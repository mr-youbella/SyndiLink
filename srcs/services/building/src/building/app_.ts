import { apartmentRoutes } from "../apartments/routes/apartments.js";
import { prisma } from "./config/database.js";
//construit et configure ton application Fastify.
import Fastify from "fastify";//crée le serveur HTTP.

import {
	buildingInternalRoutes,
} from "./modules/buildings/building.internal.routes.js";

import multipart from "@fastify/multipart";//permet de recevoir des fichiers.
import fastifyStatic from "@fastify/static";//permet de servir des fichiers statiques (les images).

import { mkdir } from "node:fs/promises";//creation du dossier sur le system de fichier

import { env } from "./config/env.js";

import { buildingRoutes } from "./modules/buildings/building.routes.js";

export async function buildApp() {
	const app = Fastify({
		logger: true,//active les logs pour suivre les requêtes et les erreurs.
		bodyLimit: 1024 * 1024,//limite la taille du corps d'une requête HTTP à 1 MiB
	});

	// Create upload directory
	await mkdir(env.uploadDirectory, {
		recursive: true,//crée aussi les dossiers parents manquants et ne provoque pas d'erreur si le dossier existe déjà.
	});

	// Multipart plugin
	await app.register(multipart, {
		limits: {
			files: 1,
			fileSize: 5 * 1024 * 1024,
			fields: 10,
			parts: 11,
		},
		throwFileSizeLimit: true,
	});

	// Static files for building images

	await app.register(fastifyStatic, {
		root: env.uploadDirectory,//indique où les images sont physiquement stockées.

		prefix: "/api/buildings/uploads/",//indique l'URL publique pour accéder aux images.

		decorateReply: false,//évite d'ajouter certaines méthodes de réponse fournies par le plugin, notamment sendFile, à l'objet reply.
	});

	// Health check
	/*
		Quand tu visites /health, tu reçois une réponse JSON indiquant que le service est opérationnel.
		Attention : cette route vérifie principalement que le serveur répond, pas que PostgreSQL fonctionne.
	*/
	app.get("/health", async () => {
		await prisma.$queryRaw`SELECT 1`;
		return {
			success: true,
			service: "buildings",
			status: "healthy",
		};
	});

	// Building routes
	/*
		POST /	/api/buildings/
		GET /	/api/buildings/
		GET /:id	/api/buildings/:id
		DELETE /:id	/api/buildings/:id
	*/
	await app.register(buildingRoutes, {
		prefix: "/api/buildings",//Enregistre toutes les routes définies dans building.routes.ts avec le préfixe /api/buildings.
	});

	await app.register(buildingInternalRoutes, {
		prefix: "/internal/buildings",
	});
	await app.register(apartmentRoutes);
	return app;
}
