//multipart pour l'upload de fichiers
//objectif : vérifier l'identité de l'utilisateur avant de lui permettre d'accéder à une route protégée.
import multipart from "@fastify/multipart";//plugin qui permet de traiter les requêtes contenant des fichiers
import type { FastifyInstance } from "fastify";//représente ton application Fastify.

/*
	Cet objet représente ton serveur Fastify. Il permet notamment de :
	- Enregistrer les routes.
	- Enregistrer les plugins.
	- Ajouter les hooks.
	- Configurer les middlewares.
	- Démarrer le serveur.	
*/
export async function registerMultipart(//function asyncronique pour enregistrer les fichier dyawlna
    app: FastifyInstance,
) {
    await app.register(multipart, {//await attend que son enregistrement soit terminé.
        limits: {
            files: 1,
            fileSize: 5 * 1024 * 1024,
            fields: 10,
            parts: 11,
        },

        throwFileSizeLimit: true,
    });
}

/*
	files: 1
	1 fichier maximum

	Ton formulaire accepte une seule image de couverture. Cela évite qu'un utilisateur envoie plusieurs fichiers dans une seule requête.
	fileSize: 5 * 1024 * 1024
	5 MiB

	Calcul : 5 × 1024 × 1024 = 5 242 880 octets.

	C'est la taille maximale autorisée pour un fichier. 5 MiB est un choix raisonnable pour une image de couverture web, mais ce n'est pas une obligation technique.
	fields: 10
	10 champs

	Nombre maximal de champs texte envoyés dans le formulaire multipart.

	Par exemple : buildingId, description, category, etc.
	parts: 11
	11 éléments

	Nombre maximal de parties dans la requête multipart.

	Une partie peut être un fichier ou un champ texte.

	Pourquoi 11 ? Parce que tu autorises :
	- 1 fichier.
	- 10 champs texte.
	Donc : 1 + 10 = 11.

	throwFileSizeLimit: true

	Si le fichier dépasse la taille autorisée, le plugin déclenche une erreur au lieu de laisser le traitement continuer normalement.
*/