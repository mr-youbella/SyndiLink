import type { FastifyRequest } from "fastify";
import { prisma } from "../lib/prisma.js";
import { generateRefreshToken, hashRefreshToken } from "./token.js";

export async function createSession(userId: string, req: FastifyRequest) {
    const refreshToken = generateRefreshToken();
    const refreshTokenHash = hashRefreshToken(refreshToken);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.session.create({
        data: {
            userId,
            refreshTokenHash,
            expiresAt,
            userAgent: req.headers["user-agent"] ?? null,
            ipAddress: req.ip,
        },
    });

    return refreshToken;
}
