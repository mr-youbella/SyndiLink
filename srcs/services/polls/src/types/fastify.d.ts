import "fastify";
import type { PollRole } from "@prisma/client";

declare module "fastify" {
	interface FastifyRequest {
		user: {
			id: string;
			buildingId: string;
			role: PollRole;
			displayName: string;
		};
	}
}