//Récupère les données, vérifie les informations, appelle le service et prépare la réponse HTTP.
import type {
    FastifyReply,
    FastifyRequest,
} from "fastify";

import { unlink } from "node:fs/promises";
import { basename, join } from "node:path";
import { randomUUID } from "node:crypto";

import { env } from "../../config/env.js";

import {
    createBuildingService,
    getBuildingsService,
    getBuildingByIdService,
    deleteBuildingService,
} from "./building.service.js";

import {
    validateBuildingData,
} from "./building.utils.js";

import type {
    CreateBuildingBody,
    BuildingParams,
    BuildingQuery,
} from "./building.types.js";

// ===================================
// CREATE BUILDING
// ===================================

export async function createBuilding(
    request: FastifyRequest<{
        Body: CreateBuildingBody;
    }>,
    reply: FastifyReply,
) {
    try {
        const userId = request.user?.id;

        if (!userId) {
            return reply.code(401).send({
                success: false,
                message: "Unauthorized",
            });
        }

        const validationError = validateBuildingData(
            request.body,
        );

        if (validationError) {
            return reply.code(400).send({
                success: false,
                message: validationError,
            });
        }

        const building = await createBuildingService(
            request.body,
            userId,
        );

        return reply.code(201).send({
            success: true,
            message: "Building created successfully",
            data: building,
        });
    } catch (error) {
        request.log.error(error);

        const prismaError = error as {
            code?: string;
        };

        if (prismaError.code === "P2002") {
            return reply.code(409).send({
                success: false,
                message: "A building or apartment with this identifier already exists",
            });
        }

        if (prismaError.code === "P2003") {
            return reply.code(400).send({
                success: false,
                message: "Invalid database relation",
            });
        }

        return reply.code(500).send({
            success: false,
            message: "Failed to create building",
        });
    }
}

// ===================================
// GET ALL BUILDINGS
// ===================================

export async function getBuildings(
    request: FastifyRequest<{
        Querystring: BuildingQuery;
    }>,
    reply: FastifyReply,
) {
    try {
        const userId = request.user?.id;

        if (!userId) {
            return reply.code(401).send({
                success: false,
                message: "Unauthorized",
            });
        }

        const result = await getBuildingsService(
            userId,
            request.query,
        );

        return reply.code(200).send({
            success: true,
            data: result.buildings,
            pagination: result.pagination,
        });
    } catch (error) {
        request.log.error(error);

        return reply.code(500).send({
            success: false,
            message: "Failed to retrieve buildings",
        });
    }
}

// ===================================
// GET BUILDING BY ID
// ===================================

export async function getBuildingById(
    request: FastifyRequest<{
        Params: BuildingParams;
    }>,
    reply: FastifyReply,
) {
    try {
        const userId = request.user?.id;

        if (!userId) {
            return reply.code(401).send({
                success: false,
                message: "Unauthorized",
            });
        }

        const building = await getBuildingByIdService(
            request.params.id,
            userId,
        );

        if (!building) {
            return reply.code(404).send({
                success: false,
                message: "Building not found",
            });
        }

        return reply.code(200).send({
            success: true,
            data: building,
        });
    } catch (error) {
        request.log.error(error);

        return reply.code(500).send({
            success: false,
            message: "Failed to retrieve building",
        });
    }
}

// ===================================
// UPLOAD COVER IMAGE
// ===================================

function isValidImage(buffer: Buffer, mimetype: string): boolean {
    if (mimetype === "image/jpeg") {
        return (
            buffer.length >= 3 &&
            buffer[0] === 0xff &&
            buffer[1] === 0xd8 &&
            buffer[2] === 0xff
        );
    }

    if (mimetype === "image/png") {
        return buffer.subarray(0, 8).equals(
            Buffer.from([
                0x89, 0x50, 0x4e, 0x47,
                0x0d, 0x0a, 0x1a, 0x0a,
            ]),
        );
    }

    if (mimetype === "image/webp") {
        return (
            buffer.toString("ascii", 0, 4) === "RIFF" &&
            buffer.toString("ascii", 8, 12) === "WEBP"
        );
    }

    return false;
}

export async function uploadBuildingCover(
    request: FastifyRequest,
    reply: FastifyReply,
) {
    try {
        const file = await request.file();

        if (!file) {
            return reply.code(400).send({
                success: false,
                message: "No image provided",
            });
        }

        const buffer = await file.toBuffer();

        if (file.file.truncated) {
            return reply.code(413).send({
                success: false,
                message: "Image exceeds the 5 MB limit",
            });
        }

        if (!isValidImage(buffer, file.mimetype)) {
            return reply.code(400).send({
                success: false,
                message: "Only valid JPEG, PNG and WEBP images are accepted",
            });
        }

        const extension = {
            "image/jpeg": ".jpg",
            "image/png": ".png",
            "image/webp": ".webp",
        }[file.mimetype];

        if (!extension) {
            return reply.code(400).send({
                success: false,
                message: "Unsupported image format",
            });
        }

        const filename = `${randomUUID()}${extension}`;

        const filePath = join(
            env.uploadDirectory,
            filename,
        );

        const { writeFile } = await import("node:fs/promises");

        await writeFile(filePath, buffer, {
            flag: "wx",
            mode: 0o640,
        });

        const imageUrl =
            `${env.publicApiUrl}/api/buildings/uploads/${filename}`;

        return reply.code(201).send({
            success: true,
            message: "Image uploaded successfully",
            data: {
                filename,
                url: imageUrl,
            },
        });
    } catch (error) {
        request.log.error(error);

        return reply.code(500).send({
            success: false,
            message: "Failed to upload building image",
        });
    }
}

// ===================================
// DELETE BUILDING
// ===================================

export async function deleteBuilding(
    request: FastifyRequest<{
        Params: BuildingParams;
    }>,
    reply: FastifyReply,
) {
    try {
        const userId = request.user?.id;

        if (!userId) {
            return reply.code(401).send({
                success: false,
                message: "Unauthorized",
            });
        }

        const building = await deleteBuildingService(
            request.params.id,
            userId,
        );

        if (!building) {
            return reply.code(404).send({
                success: false,
                message: "Building not found or permission denied",
            });
        }

        // Delete the cover image if it belongs to this service

        if (building.cover_image_url) {
            try {
                const filename = basename(
                    new URL(building.cover_image_url, "http://localhost").pathname,
                );

                if (
                    /^[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(filename)
                ) {
                    await unlink(
                        join(env.uploadDirectory, filename),
                    );
                }
            } catch {
                // The database deletion has already succeeded.
                request.log.warn("Could not delete building cover image");
            }
        }

        return reply.code(200).send({
            success: true,
            message: "Building deleted successfully",
        });
    } catch (error) {
        request.log.error(error);

        return reply.code(500).send({
            success: false,
            message: "Failed to delete building",
        });
    }
}
