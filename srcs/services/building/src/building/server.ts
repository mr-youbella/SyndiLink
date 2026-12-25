//démarre le serveur et établit la connexion avec PostgreSQL.
import "dotenv/config";//charge les variables du fichier .env.
import { buildApp } from "./app_.js";//récupère l'application Fastify configurée.
import { prisma } from "./config/database.js";//permet de se connecter à PostgreSQL.
import { env } from "./config/env.js";

async function start() {
    const app = await buildApp();

    try {
        await prisma.$connect();

        app.log.info("PostgreSQL connected");

        await app.listen({
            port: env.port,
            host: "0.0.0.0",
        });

        app.log.info(
            `Buildings service running on port ${env.port}`,
        );
    } catch (error) {
        app.log.error(error);

        await app.close();
        await prisma.$disconnect();

        process.exitCode = 1;
    }
}
//Cette fonction ferme proprement la connexion à PostgreSQL lorsque le serveur s'arrête.
async function shutdown() {
    try {
        await prisma.$disconnect();
        process.exit(0);
    } catch {
        process.exit(1);
    }
}

process.once("SIGINT", shutdown);//arrêt demandé avec Ctrl + C.
process.once("SIGTERM", shutdown);//arrêt demandé avec docker ou le systeme

start();
