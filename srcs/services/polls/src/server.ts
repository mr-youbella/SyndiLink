import { buildApp } from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./config/database.js";

const app = buildApp();

async function start() {
	try {
		await prisma.$connect();

		await app.listen({
			port: env.port,
			host: "0.0.0.0",
		});

		app.log.info(`Polls service listening on port ${env.port}`);
	} catch (error) {
		app.log.error(error);
		await prisma.$disconnect();
		process.exit(1);
	}
}

async function shutdown() {
	try {
		await app.close();
		await prisma.$disconnect();
		process.exit(0);
	} catch (error) {
		app.log.error(error);
		process.exit(1);
	}
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

start();