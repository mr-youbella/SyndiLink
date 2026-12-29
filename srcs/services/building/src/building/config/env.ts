import path from "node:path";

const port = Number(process.env.PORT ?? 5000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Invalid PORT");
}

export const env = {
    port,
    nodeEnv: process.env.NODE_ENV ?? "development",
    databaseUrl: process.env.DATABASE_URL,
    devAuth: process.env.BUILDINGS_DEV_AUTH === "true",
    uploadDirectory:
        process.env.UPLOAD_DIRECTORY ??
        path.resolve(process.cwd(), "uploads/buildings"),
    publicApiUrl: process.env.PUBLIC_API_URL ?? "",
    internalServiceToken: process.env.INTERNAL_SERVICE_TOKEN,
};

//Si DATABASE_URL n'est pas définie, ton backend ne peut pas se connecter à PostgreSQL.
if (!env.databaseUrl) {
    throw new Error("DATABASE_URL is required");
}

if (!env.internalServiceToken) {
    throw new Error("INTERNAL_SERVICE_TOKEN is required");
}
//prisma utilise les infos qui se trouve ici
//Le fichier env.ts — Configuration du backend
//Il permet de manipuler les chemins des fichiers et des dossiers.
//On l'utilise ici pour construire le chemin du dossier où les images seront stockées.
//exemple: path.resolve(process.cwd(), "uploads/buildings")

/*- process.env.PORT : récupère la variable PORT depuis l'environnement.
- ?? : si la valeur est null ou undefined, utilise la valeur à droite.
- Number() : convertit la valeur en nombre. */

//Pourquoi convertir en nombre ? Parce que les variables d'environnement sont récupérées sous forme de chaînes de caractères.