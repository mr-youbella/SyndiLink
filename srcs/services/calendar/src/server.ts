import Fastify from "fastify";
import { database } from "./database.js";
import { Prisma } from "./generated/prisma/client.js";
import { eventRoutes } from "./routes/events.js";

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
	return reply.code(503).send({ error: "The calendar database is unavailable. Try again later." });
});

server.setNotFoundHandler((_request, reply) => reply.code(404).send({ error: "Route not found." }));

server.get("/health", async () => {
	await database.$queryRaw`SELECT 1`;
	return { status: "ok" };
});

await server.register(eventRoutes);

server.addHook("onClose", async () => { await database.$disconnect(); });
process.once("SIGINT", () => { void server.close(); });
process.once("SIGTERM", () => { void server.close(); });

try {
	await database.$connect();
	await server.listen({ port: 4000, host: "0.0.0.0" });
} catch (error) {
	server.log.error(error);
	await database.$disconnect();
	process.exit(1);
}
