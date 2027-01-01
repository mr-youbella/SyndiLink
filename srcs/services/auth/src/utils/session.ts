import { hashPassword } from "./password.js";
import { randomBytes } from "node:crypto";
import type { FastifyRequest } from "fastify";
import { prisma } from "../lib/prisma.js";

export async function createSession(
    userId: string,
    req: FastifyRequest
) {
    const refreshToken = randomBytes(32).toString("hex");
    const refreshTokenHash = await hashPassword(refreshToken);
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
