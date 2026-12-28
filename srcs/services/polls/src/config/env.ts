import "dotenv/config";

function required(name: string): string {
    const value = process.env[name];

    if (!value) {
        throw new Error(`Missing environment variable: ${name}`);
    }

    return value;
}

export const env = {
    port: Number(process.env.POLLS_PORT ?? 4000),
    nodeEnv: process.env.NODE_ENV ?? "development",
    databaseUrl: required("DATABASE_URL"),
    devAuth: process.env.POLLS_DEV_AUTH === "true",

    buildingsInternalUrl: required("BUILDINGS_INTERNAL_URL"),
    internalServiceToken: required("INTERNAL_SERVICE_TOKEN"),
};