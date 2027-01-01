//Définissent les URL et les méthodes HTTP, puis indiquent quel controller appeler.
import type { FastifyInstance } from "fastify";
import {
	buildingMembersParamsSchema,
	getBuildingMembersParamsSchema,
	reviewBuildingJoinRequestSchema,
} from "./building.schema.js";
import { leaveBuilding, removeBuildingMember } from "./building.controller.js";
import { changeBuildingMemberRole } from "./building.controller.js";
import {
	getBuildingJoinRequests,
	approveBuildingJoinRequest,
	rejectBuildingJoinRequest,
	createBuildingJoinRequest,
} from "./building.controller.js";
import {
	getBuildingMembers,
} from "./building.controller.js";
import {
	createBuilding,
	getBuildings,
	getBuildingById,
	uploadBuildingCover,
	deleteBuilding,
} from "./building.controller.js";

import {
	authenticateUser,
} from "../../plugings/auth.js";

import {
	createBuildingSchema,
	buildingParamsSchema,
	buildingListQuerySchema,
	buildingScopeQuerySchema,
} from "./building.schema.js";

import type {
	CreateBuildingBody,
	BuildingParams,
	BuildingQuery,
	BuildingMembersParams,
	ReviewBuildingJoinRequestParams,
} from "./building.types.js";

import {
	updateBuilding,
} from "./building.controller.js";

import {
	updateBuildingSchema,
} from "./building.schema.js";

import type {
	UpdateBuildingBody,
	BuildingJoinRequestParams
} from "./building.types.js";



export async function buildingRoutes(
	app: FastifyInstance,
) {
	// Upload cover image
	app.post(
		"/upload-cover",
		{
			preHandler: authenticateUser,
		},
		uploadBuildingCover,
	);

	// Create building
	app.post<{
		Body: CreateBuildingBody;
	}>(
		"/",
		{
			schema: createBuildingSchema,
			preHandler: authenticateUser,
		},
		createBuilding,
	);

	// Get all buildings of authenticated user
	app.get<{
		Querystring: BuildingQuery;
	}>(
		"/",
		{
			schema: buildingListQuerySchema,
			preHandler: authenticateUser,
		},
		getBuildings,
	);

	// Get building details

	app.get<{
		Params: BuildingParams;
		Querystring: BuildingQuery;
	}>(
		"/:id",
		{
			schema: { ...getBuildingMembersParamsSchema, ...buildingScopeQuerySchema },
			preHandler: authenticateUser,
		},
		getBuildingById,
	);

	// Update building settings

	app.patch<{
		Params: BuildingParams;
		Body: UpdateBuildingBody;
	}>(
		"/:id",
		{
			schema: {
				...buildingParamsSchema,
				...updateBuildingSchema,
			},
			preHandler: authenticateUser,
		},
		updateBuilding,
	);

	// Delete building

	app.delete<{
		Params: BuildingParams;
	}>(
		"/:id",
		{
			schema: buildingParamsSchema,
			preHandler: authenticateUser,
		},
		deleteBuilding,
	);

	// Get building members

	app.get<{
		Params: BuildingMembersParams;
	}>(
		"/:id/members",
		{
			schema: getBuildingMembersParamsSchema,
			preHandler: authenticateUser,
		},
		getBuildingMembers,
	);

	// Send a request to join a building

	app.post<{
		Body: BuildingJoinRequestParams;
	}>(
		"/requests",
		{
			schema: buildingMembersParamsSchema,
			preHandler: authenticateUser,
		},
		createBuildingJoinRequest,
	);

	// Get pending building join requests

	app.get<{
		Params: { id: string };
	}>(
		"/:id/requests",
		{
			schema: getBuildingMembersParamsSchema,
			preHandler: authenticateUser,
		},
		getBuildingJoinRequests,
	);

	app.patch<{
		Params: ReviewBuildingJoinRequestParams;
	}>(
		"/:id/requests/:requestId/approve",
		{
			schema: reviewBuildingJoinRequestSchema,
			preHandler: authenticateUser,
		},
		approveBuildingJoinRequest,
	);

	app.patch<{
		Params: ReviewBuildingJoinRequestParams;
	}>(
		"/:id/requests/:requestId/reject",
		{
			schema: reviewBuildingJoinRequestSchema,
			preHandler: authenticateUser,
		},
		rejectBuildingJoinRequest,
	);


	app.patch<{
		Params: {
			id: string;
			memberId: string;
		};
		Body: {
			role: "syndic" | "owner" | "resident";
		};
	}>(
		"/:id/members/:memberId/role",
		{
			preHandler: authenticateUser,
		},
		changeBuildingMemberRole,
	);

	// Leave building
	app.delete<{
		Params: BuildingParams;
	}>(
		"/:id/leave",
		{
			schema: buildingParamsSchema,
			preHandler: authenticateUser,
		},
		leaveBuilding,
	);


	// Remove resident
	app.delete<{
		Params: {
			id: string;
			userId: string;
		};
	}>(
		"/:id/members/:userId",
		{
			preHandler: authenticateUser,
		},
		removeBuildingMember,
	);
}

