import type { FastifyInstance } from "fastify";
import type { EventType } from "../generated/prisma/enums.js";
import { database } from "../database.js";
import { getActiveBuildingMember } from "../buildings.js";

type BuildingParams = { buildingId: string };
type EventParams = BuildingParams & { eventId: string };
type EventInput = { title: string; description?: string | null; type: EventType; start_at: string; end_at: string };

const userIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const buildingParams = { type: "object", required: ["buildingId"], additionalProperties: false, properties: { buildingId: { type: "string", format: "uuid" } } };
const eventParams = { ...buildingParams, required: ["buildingId", "eventId"], properties: { ...buildingParams.properties, eventId: { type: "string", format: "uuid" } } };
const eventProperties = {
	title: { type: "string", minLength: 1, maxLength: 150, pattern: "\\S" },
	description: { type: "string", nullable: true, maxLength: 2000 },
	type: { type: "string", enum: ["meeting", "maintenance", "announcement"] },
	start_at: { type: "string", format: "date-time", pattern: "(?:Z|[+-]\\d{2}:\\d{2})$" },
	end_at: { type: "string", format: "date-time", pattern: "(?:Z|[+-]\\d{2}:\\d{2})$" },
};
const eventBody = { type: "object", additionalProperties: false, properties: eventProperties, required: ["title", "type", "start_at", "end_at"] };
const patchBody = { type: "object", additionalProperties: false, properties: eventProperties, minProperties: 1 };
const collectionPath = "/api/calendar/:buildingId/events";

export async function eventRoutes(server: FastifyInstance) {
	server.addHook<{ Params: BuildingParams }>("preHandler", async (request, reply) => {
		if (process.env.NODE_ENV !== "development" || process.env.CALENDAR_DEV_AUTH !== "true")
			return reply.code(401).send({ error: "Authentication is required. Development access is disabled." });

		const userId = request.headers["x-user-id"];

		if (typeof userId !== "string" || !userIdPattern.test(userId))
			return reply.code(401).send({ error: "Missing or invalid x-user-id." });

		let member;
		try {
			member = await getActiveBuildingMember(request.params.buildingId, userId.toLowerCase());
		} catch (error) {
			request.log.error({ err: error }, "Building membership verification failed");
			return reply.code(503).send({ error: "Unable to verify building membership. Try again later." });
		}

		if (!member)
			return reply.code(403).send({ error: "You are not an active member of this building." });

		if (request.method !== "GET" && member.role === "resident")
			return reply.code(403).send({ error: "Only an owner or syndic can manage calendar events." });
	});

	server.get<{ Params: BuildingParams }>(collectionPath, { schema: { params: buildingParams } }, async (request) => {
		return database.event.findMany({ where: { building_id: request.params.buildingId }, orderBy: [{ start_at: "asc" }, { id: "asc" }] });
	});

	server.post<{ Params: BuildingParams; Body: EventInput }>(collectionPath, { schema: { params: buildingParams, body: eventBody } }, async (request, reply) => {
		const { buildingId } = request.params;
		const body = request.body;
		const startAt = new Date(body.start_at);
		const endAt = new Date(body.end_at);

		if (!Number.isFinite(startAt.getTime()) || !Number.isFinite(endAt.getTime()) || endAt <= startAt)
			return reply.code(400).send({ error: "The end time must be after a valid start time." });

		const event = await database.event.create({ data: { building_id: buildingId, created_by: request.headers["x-user-id"] as string, title: body.title.trim(), description: body.description ?? null, type: body.type, start_at: startAt, end_at: endAt } });
		return reply.code(201).send(event);
	});

	server.patch<{ Params: EventParams; Body: Partial<EventInput> }>(`${collectionPath}/:eventId`, { schema: { params: eventParams, body: patchBody } }, async (request, reply) => {
		const { buildingId, eventId } = request.params;
		const body = request.body;
		const existing = await database.event.findFirst({ where: { id: eventId, building_id: buildingId } });

		if (!existing)
			return reply.code(404).send({ error: "Event not found in this building." });

		const startAt = new Date(body.start_at ?? existing.start_at);
		const endAt = new Date(body.end_at ?? existing.end_at);

		if (!Number.isFinite(startAt.getTime()) || !Number.isFinite(endAt.getTime()) || endAt <= startAt)
			return reply.code(400).send({ error: "The end time must be after a valid start time." });

		return database.event.update({ where: { id: eventId, building_id: buildingId }, data: { ...body, title: body.title?.trim(), start_at: startAt, end_at: endAt } });
	});

	server.delete<{ Params: EventParams }>(`${collectionPath}/:eventId`, { schema: { params: eventParams } }, async (request, reply) => {
		const result = await database.event.deleteMany({ where: { id: request.params.eventId, building_id: request.params.buildingId } });

		if (result.count === 0)
			return reply.code(404).send({ error: "Event not found in this building." });

		return reply.code(204).send();
	});
}
