import { database } from "./database.js";
import { buildServer } from "./app.js";

const server = await buildServer();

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
