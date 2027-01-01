//auth pour l'authentification
import type {
    FastifyReply,//permet de construire la réponse HTTP envoyée au client.
    FastifyRequest,//représente la requête HTTP reçue par le serveur.
} from "fastify";

import { env } from "../config/env.js";

declare module "fastify" {//Normalement, Fastify ne connaît pas ta propriété personnalisée user,  Pour pouvoir récupérer facilement l'utilisateur connecté dans tes controllers :
    interface FastifyRequest {
        user: {
            id: string;
        } | null;
    }
}

const UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;//Cette expression régulière vérifie que l'identifiant respecte le format UUID., car dans mon schéma Prisma, user_id est de type UUID.

export async function authenticateUser(//C'est une fonction qui sera utilisée comme middleware (hook preHandler) avant l'exécution du controller.
    request: FastifyRequest,//fin kiwselna request
    reply: FastifyReply,//hna ou cas ou kan chi erreur
) {
    request.user = null;

    if (!env.devAuth) {//requeste refuse (false) , j'ai créé cette logique temporaire pour tester le backend sans avoir encore intégré mon vrai système d'authentification.
        return reply.code(401).send({
            success: false,
            message: "Authentication provider is not configured",
        });
    }

    const userId = request.headers["x-user-id"];

    if (
        typeof userId !== "string" ||
        !UUID_REGEX.test(userId)
    ) {
        return reply.code(401).send({
            success: false,
            message: "Unauthorized",
        });
    }
	/* 
		Si tout est valide, je enregistres l'identifiant dans request.user.
		toLowerCase() convertit les lettres en minuscules pour normaliser l'UUID.
		Le controller peut maintenant récupérer l'utilisateur. 
	*/
    request.user = {
        id: userId.toLowerCase(),
    };
}
