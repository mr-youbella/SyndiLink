import { readFile } from "node:fs/promises";
import { SignJWT, jwtVerify } from "jose";

const secretPath = process.env.JWT_SECRET_PATH;

if (!secretPath) {
    throw new Error("JWT_SECRET_PATH is not configured");
}

const secretPromise = readFile(secretPath, "utf8").then((value) => {
    const secret = value.trim();
    if (!/^[a-f0-9]{64}$/i.test(secret))
        throw new Error("Invalid JWT HS256 secret");
    return(Buffer.from(secret, "hex"));
});

const JWT_ISSUER = "syndilink-auth";
const JWT_AUDIENCE = "syndilink";
const ACCESS_TOKEN_EXPIRATION = "15m";

export async function generateAccessToken(userId: string): Promise<string> {
    const secret = await secretPromise;
    return new SignJWT({})
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(userId)
        .setIssuer(JWT_ISSUER)
        .setAudience(JWT_AUDIENCE)
        .setIssuedAt()
        .setExpirationTime(ACCESS_TOKEN_EXPIRATION)
        .sign(secret);
}

export async function verifyAccessToken(token: string) {
    const secret = await secretPromise;
    const { payload } = await jwtVerify(token, secret, {
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE,
        algorithms: ["HS256"],
    });

    if (!payload.sub){
        throw new Error("Invalid access token");
	}
    return { userId: payload.sub };
}
