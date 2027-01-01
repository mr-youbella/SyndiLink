import Fastify from "fastify";
import { database } from "./database.js";
import { Prisma } from "./generated/prisma/client.js";
import { eventRoutes } from "./routes/events.js";

export async function buildServer() {
	const server = Fastify({ logger: true, ajv: { customOptions: { coerceTypes: false, removeAdditional: false } } });

	server.setErrorHandler((error, request, reply) => {
		if (error instanceof Error && "statusCode" in error && typeof error.statusCode === "number" && error.statusCode < 500)
			return reply.code(error.statusCode).send({ error: error.message });

		if (error instanceof Prisma.PrismaClientKnownRequestError) {
			if (error.code === "P2025")
				return reply.code(404).send({ error: "Event not found in this building." });

			if (error.code === "P2000" || error.code === "P2004")
				return reply.code(400).send({ error: "Event data violates a database constraint." });
		}

		request.log.error({ err: error }, "Calendar request failed");
		const unavailableCodes = ["P1000", "P1001", "P1002", "P1003", "P1008", "P1010", "P1011", "P1017", "P2024", "P2037"];
		const isDatabaseUnavailable = (error instanceof Prisma.PrismaClientKnownRequestError && unavailableCodes.includes(error.code)) || (error instanceof Prisma.PrismaClientInitializationError && unavailableCodes.includes(error.errorCode ?? ""));

		if (isDatabaseUnavailable)
			return reply.code(503).send({ error: "The calendar database is unavailable. Try again later." });

		if (error instanceof Error && "statusCode" in error && error.statusCode === 503)
			return reply.code(503).send({ error: "A calendar dependency is unavailable. Try again later." });

		return reply.code(500).send({ error: "An unexpected internal server error occurred." });
	});

	server.setNotFoundHandler((_request, reply) => reply.code(404).send({ error: "Route not found." }));

	server.get("/health", async () => {
		await database.$queryRaw`SELECT 1`;
		return { status: "ok" };
	});

	await server.register(eventRoutes);

	server.addHook("onClose", async () => { await database.$disconnect(); });
	return server;
}
