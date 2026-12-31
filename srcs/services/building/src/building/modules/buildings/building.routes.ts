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
	CreateBuildingRoleTransferBody,
	BuildingRoleTransferParams,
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

import {
	createBuildingRoleTransfer,
	getBuildingRoleTransfers,
	acceptBuildingRoleTransfer,
	rejectBuildingRoleTransfer,
} from "./building.controller.js";

import {
	buildingRoleTransferParamsSchema,
	buildingRoleTransferRequestParamsSchema,
	createBuildingRoleTransferBodySchema,
} from "./building.schema.js";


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


	// Create a role transfer request
	app.post<{
		Params: { id: string };
		Body: CreateBuildingRoleTransferBody;
	}>(
		"/:id/role-transfers",
		{
			schema: {
				params: buildingRoleTransferParamsSchema,
				body: createBuildingRoleTransferBodySchema,
			},
			preHandler: authenticateUser,
		},
		createBuildingRoleTransfer,
	);

	// Get building role transfer requests
	app.get<{
		Params: { id: string };
	}>(
		"/:id/role-transfers",
		{
			schema: {
				params: buildingRoleTransferParamsSchema,
			},
			preHandler: authenticateUser,
		},
		getBuildingRoleTransfers,
	);

	// Accept a role transfer request
	app.patch<{
		Params: BuildingRoleTransferParams;
	}>(
		"/:id/role-transfers/:requestId/accept",
		{
			schema: {
				params: buildingRoleTransferRequestParamsSchema,
			},
			preHandler: authenticateUser,
		},
		acceptBuildingRoleTransfer,
	);

	// Reject a role transfer request
	app.patch<{
		Params: BuildingRoleTransferParams;
	}>(
		"/:id/role-transfers/:requestId/reject",
		{
			schema: {
				params: buildingRoleTransferRequestParamsSchema,
			},
			preHandler: authenticateUser,
		},
		rejectBuildingRoleTransfer,
	);


	app.patch<{
		Params: {
			id: string;
			memberId: string;
		};
		Body: {
			role: "syndic" | "owner";
			leave_building?: boolean;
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

