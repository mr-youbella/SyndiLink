import type { FastifyInstance } from "fastify";
import type { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../../building/config/database.js";
import { authenticateUser } from "../../building/plugings/auth.js";

type BuildingParams = { id: string };
type ApartmentParams = BuildingParams & { apartmentId: string };
type FloorParams = BuildingParams & { floorNumber: number };
type ApartmentBody = { number: string; floor_number: number; memberIds?: string[]; external_name?: string | null };
type FloorBody = { floor_number: number; apartments: string[] };

const buildingId = { type: "string", minLength: 1, maxLength: 50, pattern: "^[a-zA-Z0-9-]+$" };
const floorNumber = { type: "integer", minimum: 0, maximum: 2147483647 };
const apartmentNumber = { type: "string", minLength: 1, maxLength: 50, pattern: ".*\\S.*" };

const apartmentBuildingParams = {
	type: "object",
	required: ["id"],
	properties: { id: buildingId },
};

const apartmentParams = {
	type: "object",
	required: ["id", "apartmentId"],
	properties: {
		id: buildingId,
		apartmentId: { type: "string", pattern: "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$" },
	},
};

const floorParams = {
	type: "object",
	required: ["id", "floorNumber"],
	properties: { id: buildingId, floorNumber },
};

const assignmentProperties = {
	memberIds: { type: "array", uniqueItems: true, maxItems: 100, items: { type: "string", format: "uuid" } },
	external_name: { type: "string", nullable: true, minLength: 1, maxLength: 120, pattern: "\\S" },
};

const createApartmentBody = {
	type: "object",
	additionalProperties: false,
	required: ["number", "floor_number"],
	properties: { number: apartmentNumber, floor_number: floorNumber, ...assignmentProperties },
};

const updateApartmentBody = {
	type: "object",
	additionalProperties: false,
	minProperties: 1,
	properties: { number: apartmentNumber, floor_number: floorNumber, ...assignmentProperties },
};

const createFloorBody = {
	type: "object",
	additionalProperties: false,
	required: ["floor_number", "apartments"],
	properties: {
		floor_number: floorNumber,
		apartments: { type: "array", minItems: 1, maxItems: 31, items: apartmentNumber },
	},
};

const updateFloorBody = {
	type: "object",
	additionalProperties: false,
	required: ["floor_number"],
	properties: { floor_number: floorNumber },
};

function fail(statusCode: number, code: string, message: string): never {
	throw Object.assign(new Error(message), { statusCode, code });
}

async function getManagedBuilding(transaction: Prisma.TransactionClient, buildingId: string, userId: string) {
	const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(buildingId);
	const building = await transaction.building.findFirst({
		where: isUuid ? { id: buildingId } : { code: buildingId.toUpperCase() },
		select: { id: true },
	});

	if (!building)
		fail(404, "BUILDING_NOT_FOUND", "Building not found");

	await transaction.$queryRaw`SELECT id FROM buildings WHERE id = ${building.id}::uuid FOR UPDATE`;
	await transaction.$queryRaw`SELECT id FROM building_members WHERE building_id = ${building.id}::uuid AND user_id = ${userId}::uuid FOR UPDATE`;
	const member = await transaction.buildingMember.findUnique({
		where: { building_id_user_id: { building_id: building.id, user_id: userId } },
	});

	if (!member || member.status !== "active" || (member.role !== "owner" && member.role !== "syndic"))
		fail(403, "NOT_MANAGER", "Active owner or syndic membership is required");

	return building.id;
}

async function checkApartmentNumber(transaction: Prisma.TransactionClient, buildingId: string, number: string, exceptId?: string) {
	const duplicate = await transaction.apartment.findFirst({
		where: { building_id: buildingId, number: { equals: number, mode: "insensitive" }, ...(exceptId ? { id: { not: exceptId } } : {}) },
	});

	if (duplicate)
		fail(409, "APARTMENT_DUPLICATE", "Apartment number already exists in this building");
}

async function saveAssignments(transaction: Prisma.TransactionClient, buildingId: string, apartmentId: string, body: Partial<ApartmentBody>) {
	if (body.memberIds === undefined && body.external_name === undefined)
		return;

	const apartment = await transaction.apartment.findUniqueOrThrow({ where: { id: apartmentId }, include: { members: true } });
	let externalName = body.external_name === undefined ? apartment.external_name : body.external_name?.trim() || null;
	if (body.memberIds && body.memberIds.length > 0)
		externalName = null;
	const hasMembers = body.memberIds === undefined ? apartment.members.length > 0 : body.memberIds.length > 0;
	if (externalName && hasMembers)
		fail(400, "ASSIGNMENT_CONFLICT", "Choose building members or an unregistered name, not both");

	if (body.memberIds !== undefined) {
		const memberIds = body.memberIds;
		await transaction.$queryRaw`SELECT id FROM building_members WHERE building_id = ${buildingId}::uuid ORDER BY id FOR UPDATE`;
		const members = await transaction.buildingMember.findMany({ where: { building_id: buildingId, user_id: { in: memberIds }, status: "active" }, select: { id: true } });
		if (members.length !== memberIds.length)
			fail(400, "INVALID_MEMBERS", "Select active members of this building");

		await transaction.apartmentMember.deleteMany({ where: { apartment_id: apartmentId, building_member_id: { notIn: members.map((member) => member.id) } } });
		if (members.length > 0)
			await transaction.apartmentMember.createMany({ data: members.map((member) => ({ apartment_id: apartmentId, building_member_id: member.id })), skipDuplicates: true });
	}

	await transaction.apartment.update({ where: { id: apartmentId }, data: { external_name: externalName } });
}

export async function apartmentRoutes(server: FastifyInstance) {
	server.addHook("preHandler", authenticateUser);

	server.setErrorHandler((error, request, reply) => {
		const failure = error as { statusCode?: number; code?: string; message?: string };
		if (failure.statusCode && failure.statusCode < 500)
			return reply.code(failure.statusCode).send({ success: false, code: failure.code, message: failure.message });

		if (failure.code === "P2002")
			return reply.code(409).send({ success: false, code: "APARTMENT_DUPLICATE", message: "Apartment number already exists" });

		if (failure.code === "P2034" || failure.code === "P2003" || failure.code === "P2025")
			return reply.code(409).send({ success: false, code: "CONFLICT", message: "Building data changed. Please refresh and try again" });

		request.log.error(error);
		return reply.code(500).send({ success: false, message: "Apartment management failed" });
	});

	server.post<{ Params: BuildingParams; Body: ApartmentBody }>("/api/buildings/:id/apartments", { schema: { params: apartmentBuildingParams, body: createApartmentBody } },
		async (request, reply) => {
			const body = request.body;
			const data = await prisma.$transaction(async (transaction) => {
				const id = await getManagedBuilding(transaction, request.params.id, request.user!.id);
				const number = body.number.trim();
				await checkApartmentNumber(transaction, id, number);
				const apartment = await transaction.apartment.create({ data: { building_id: id, number, floor_number: body.floor_number } });
				await saveAssignments(transaction, id, apartment.id, body);
				return transaction.apartment.findUniqueOrThrow({ where: { id: apartment.id } });
			});
			return reply.code(201).send({ success: true, data });
		},
	);

	server.patch<{ Params: ApartmentParams; Body: Partial<ApartmentBody> }>("/api/buildings/:id/apartments/:apartmentId", { schema: { params: apartmentParams, body: updateApartmentBody } },
		async (request, reply) => {
			const { apartmentId } = request.params;
			const body = request.body;
			const data = await prisma.$transaction(async (transaction) => {
				const id = await getManagedBuilding(transaction, request.params.id, request.user!.id);
				await transaction.$queryRaw`SELECT id FROM apartments WHERE id = ${apartmentId}::uuid AND building_id = ${id}::uuid FOR UPDATE`;
				const apartment = await transaction.apartment.findFirst({ where: { id: apartmentId, building_id: id } });

				if (!apartment)
					fail(404, "APARTMENT_NOT_FOUND", "Apartment not found in this building");

				const number = body.number?.trim();
				if (number !== undefined)
					await checkApartmentNumber(transaction, id, number, apartmentId);

				await saveAssignments(transaction, id, apartment.id, body);
				return transaction.apartment.update({ where: { id: apartment.id }, data: { number, floor_number: body.floor_number } });
			});
			return reply.code(200).send({ success: true, data });
		},
	);

	server.delete<{ Params: ApartmentParams }>("/api/buildings/:id/apartments/:apartmentId", { schema: { params: apartmentParams } },
		async (request, reply) => {
			const { apartmentId } = request.params;
			const data = await prisma.$transaction(async (transaction) => {
				const id = await getManagedBuilding(transaction, request.params.id, request.user!.id);
				await transaction.$queryRaw`SELECT id FROM apartments WHERE id = ${apartmentId}::uuid AND building_id = ${id}::uuid FOR UPDATE`;
				const apartment = await transaction.apartment.findFirst({
					where: { id: apartmentId, building_id: id },
					include: { _count: { select: { members: true } } },
				});

				if (!apartment)
					fail(404, "APARTMENT_NOT_FOUND", "Apartment not found in this building");

				if (apartment._count.members > 0 || apartment.external_name)
					fail(409, "APARTMENT_ASSIGNED", "Remove apartment assignments before deleting it");

				await transaction.apartment.delete({ where: { id: apartment.id } });
				return { id: apartment.id };
			});
			return reply.code(200).send({ success: true, data });
		},
	);

	server.post<{ Params: BuildingParams; Body: FloorBody }>("/api/buildings/:id/floors", { schema: { params: apartmentBuildingParams, body: createFloorBody } },
		async (request, reply) => {
			const body = request.body;
			const data = await prisma.$transaction(async (transaction) => {
				const id = await getManagedBuilding(transaction, request.params.id, request.user!.id);
				const existing = await transaction.apartment.findFirst({ where: { building_id: id, floor_number: body.floor_number } });

				if (existing)
					fail(409, "FLOOR_EXISTS", "Floor already exists");

				const numbers = body.apartments.map((number) => number.trim());
				if (new Set(numbers.map((number) => number.toLowerCase())).size !== numbers.length)
					fail(409, "APARTMENT_DUPLICATE", "Apartment numbers must be unique");

				for (const number of numbers)
					await checkApartmentNumber(transaction, id, number);

				await transaction.apartment.createMany({ data: numbers.map((number) => ({ building_id: id, number, floor_number: body.floor_number })) });
				return transaction.apartment.findMany({ where: { building_id: id, floor_number: body.floor_number }, orderBy: { number: "asc" } });
			});
			return reply.code(201).send({ success: true, data });
		},
	);

	server.patch<{ Params: FloorParams; Body: { floor_number: number } }>("/api/buildings/:id/floors/:floorNumber", { schema: { params: floorParams, body: updateFloorBody } },
		async (request, reply) => {
			const newFloorNumber = request.body.floor_number;
			const { floorNumber } = request.params;
			const data = await prisma.$transaction(async (transaction) => {
				const id = await getManagedBuilding(transaction, request.params.id, request.user!.id);
				const source = await transaction.apartment.findFirst({ where: { building_id: id, floor_number: floorNumber } });

				if (!source)
					fail(404, "FLOOR_NOT_FOUND", "Floor not found");

				if (floorNumber !== newFloorNumber) {
					const target = await transaction.apartment.findFirst({ where: { building_id: id, floor_number: newFloorNumber } });
					if (target)
						fail(409, "FLOOR_EXISTS", "Target floor already exists");
				}

				await transaction.apartment.updateMany({ where: { building_id: id, floor_number: floorNumber }, data: { floor_number: newFloorNumber } });
				return transaction.apartment.findMany({ where: { building_id: id, floor_number: newFloorNumber }, orderBy: { number: "asc" } });
			});
			return reply.code(200).send({ success: true, data });
		},
	);

	server.delete<{ Params: FloorParams }>("/api/buildings/:id/floors/:floorNumber", { schema: { params: floorParams } }, async (request, reply) => {
		const { floorNumber } = request.params;
		const data = await prisma.$transaction(async (transaction) => {
			const id = await getManagedBuilding(transaction, request.params.id, request.user!.id);
			await transaction.$queryRaw`SELECT id FROM apartments WHERE building_id = ${id}::uuid AND floor_number = ${floorNumber} ORDER BY id FOR UPDATE`;
			const apartments = await transaction.apartment.findMany({
				where: { building_id: id, floor_number: floorNumber },
				include: { _count: { select: { members: true } } },
			});

			if (apartments.length === 0)
				fail(404, "FLOOR_NOT_FOUND", "Floor not found");

			if (apartments.some((apartment) => apartment._count.members > 0 || apartment.external_name))
				fail(409, "APARTMENT_ASSIGNED", "Remove all apartment assignments before deleting this floor");

			return transaction.apartment.deleteMany({ where: { building_id: id, floor_number: floorNumber } });
		});
		return reply.code(200).send({ success: true, data });
	});
}
