import { readFile } from "node:fs/promises";
import { importPKCS8, importSPKI, SignJWT, jwtVerify } from "jose";

const privateKeyPath = process.env.JWT_PRIVATE_KEY_PATH ?? "keys/private.pem";
const publicKeyPath = process.env.JWT_PUBLIC_KEY_PATH ?? "keys/public.pem";

const privateKeyPromise = readFile(privateKeyPath, "utf8")
    .then((key) => importPKCS8(key, "RS256"));

const publicKeyPromise = readFile(publicKeyPath, "utf8")
    .then((key) => importSPKI(key, "RS256"));

const JWT_ISSUER = "syndilink-auth";
const JWT_AUDIENCE = "syndilink";
const ACCESS_TOKEN_EXPIRATION = "15m";

export async function generateAccessToken(userId: string): Promise<string> {
    const privateKey = await privateKeyPromise;

    return new SignJWT({})
        .setProtectedHeader({ alg: "RS256" })
        .setSubject(userId)
        .setIssuer(JWT_ISSUER)
        .setAudience(JWT_AUDIENCE)
        .setIssuedAt()
        .setExpirationTime(ACCESS_TOKEN_EXPIRATION)
        .sign(privateKey);
}

export async function verifyAccessToken(token: string) {
    const publicKey = await publicKeyPromise;

    const { payload } = await jwtVerify(token, publicKey, {
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE,
        algorithms: ["RS256"],
    });

    if (!payload.sub)
        throw new Error("Invalid access token");

    return {
        userId: payload.sub,
    };
}
