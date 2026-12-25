import { PrismaPg } from "@prisma/adapter-pg";//permet au prisma de connecter a postgresql a travers son driver
import { PrismaClient } from "../../generated/prisma/client.js";//client généré par Prisma pour effectuer les opérations sur la base de données like create, findMany, update, delete
import { env } from "./env.js";

//hna asidi fin kan9ado dak adapter bach ntconnectaw m3a postqresal
const adapter = new PrismaPg({
    connectionString: env.databaseUrl!,//l'adresse de connexion à PostgreSQL. et ! indique à TypeScript que cette valeur n'est pas null ou undefined (tu l'as déjà vérifiée dans env.ts).
});

//crées une instance de PrismaClient configurée avec ton adapter.
export const prisma = new PrismaClient({//effectuer les requêtes CRUD.
    adapter,
});
