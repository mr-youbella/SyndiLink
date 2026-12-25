//Définissent les URL et les méthodes HTTP, puis indiquent quel controller appeler.
import type { FastifyInstance } from "fastify";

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
} from "./building.schema.js";

import type {
    CreateBuildingBody,
    BuildingParams,
    BuildingQuery,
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
    }>(
        "/:id",
        {
            schema: buildingParamsSchema,
            preHandler: authenticateUser,
        },
        getBuildingById,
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
}
