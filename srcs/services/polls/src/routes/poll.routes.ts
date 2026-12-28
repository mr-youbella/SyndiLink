import type {
	FastifyInstance,
	FastifyReply,
	FastifyRequest,
} from "fastify";

import {
    getActiveBuildingMember,
} from "../services/buildings.client.js";
import * as controller from "../controllers/poll.controller.js";

const UUID =
	/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function authenticate(
    request: FastifyRequest,
    reply: FastifyReply,
) {
    const { buildingId } = request.params as {
        buildingId: string;
    };

    const userId = request.headers["x-user-id"];

    if (!UUID.test(buildingId)) {
        return reply.status(400).send({
            message: "Invalid building ID.",
        });
    }

    if (
        typeof userId !== "string" ||
        !UUID.test(userId)
    ) {
        return reply.status(401).send({
            message: "Missing or invalid x-user-id.",
        });
    }

    try {
        const member = await getActiveBuildingMember(
            buildingId,
            userId,
        );

        if (!member) {
            return reply.status(403).send({
                message: "You are not an active member of this building.",
            });
        }

        request.user = {
            id: member.user_id,
            buildingId,
            role: member.role,
            displayName: member.user_id,
            // displayName: member.user_id,
        };
    } catch (error) {
        request.log.error(error);

        return reply.status(503).send({
            message: "Unable to verify building membership.",
        });
    }
}

export async function pollRoutes(app: FastifyInstance) {
	app.addHook("preHandler", authenticate);

	app.get("/:buildingId", controller.list);
	app.post("/:buildingId", controller.create);

	app.post(
		"/:buildingId/:pollId/votes",
		{
			schema: {
				body: {
					type: "object",
					required: ["optionId"],
					properties: {
						optionId: {
							anyOf: [
								{ type: "string", format: "uuid" },
								{ type: "null" },
							],
						},
					},
					additionalProperties: false,
				},
			},
		},
		controller.vote,
	);

	app.post(
		"/:buildingId/:pollId/close",
		controller.close,
	);

	app.delete(
		"/:buildingId/:pollId",
		controller.remove,
	);
}
