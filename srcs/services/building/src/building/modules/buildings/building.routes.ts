//Définissent les URL et les méthodes HTTP, puis indiquent quel controller appeler.
import type { FastifyInstance } from "fastify";
import {
	buildingMembersParamsSchema,
	getBuildingMembersParamsSchema,
} from "./building.schema.js";
import {
    getBuildingJoinRequests,
} from "./building.controller.js";
import {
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
}
