import type {
    FastifyInstance,
    FastifyReply,
    FastifyRequest,
} from "fastify";

import { timingSafeEqual } from "node:crypto";

import { prisma } from "../../config/database.js";
import { env } from "../../config/env.js";

const UUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isAuthorized(request: FastifyRequest): boolean {
    const token = request.headers["x-internal-service-token"];

    if (
        typeof token !== "string" ||
        !env.internalServiceToken
    ) {
        return false;
    }

    const received = Buffer.from(token);
    const expected = Buffer.from(env.internalServiceToken);

    return (
        received.length === expected.length &&
        timingSafeEqual(received, expected)
    );
}

export async function buildingInternalRoutes(
    app: FastifyInstance,
) {
    app.get<{
        Params: {
            buildingId: string;
        };
        Querystring: {
            userId?: string;
        };
    }>(
        "/:buildingId/members",
        async (
            request: FastifyRequest<{
                Params: {
                    buildingId: string;
                };
                Querystring: {
                    userId?: string;
                };
            }>,
            reply: FastifyReply,
        ) => {
            if (!isAuthorized(request)) {
                return reply.code(401).send({
                    success: false,
                    message: "Unauthorized internal service",
                });
            }

            const { buildingId } = request.params;
            const { userId } = request.query;

            if (!UUID.test(buildingId)) {
                return reply.code(400).send({
                    success: false,
                    message: "Invalid building ID",
                });
            }

            if (userId !== undefined && !UUID.test(userId)) {
                return reply.code(400).send({
                    success: false,
                    message: "Invalid user ID",
                });
            }

            const members = await prisma.buildingMember.findMany({
                where: {
                    building_id: buildingId,
                    status: "active",
                    ...(userId ? { user_id: userId } : {}),
                },
                select: {
                    user_id: true,
                    role: true,
                    status: true,
                },
            });

            return reply.code(200).send({
                success: true,
                data: members,
            });
        },
    );
}