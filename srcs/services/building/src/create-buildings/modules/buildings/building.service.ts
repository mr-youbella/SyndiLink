//Effectue les opérations nécessaires avec Prisma et PostgreSQL.
import { prisma } from "../../config/database.js";

import type {
    CreateBuildingBody,
    BuildingQuery,
} from "./building.types.js";

import {
    generateBuildingCode,
} from "./building.utils.js";

// ===================================
// CREATE BUILDING
// ===================================

export async function createBuildingService(
    data: CreateBuildingBody,
    userId: string,
) {
    const apartments = data.floors.flatMap((floor) =>
        floor.apartments.map((number) => ({
            number: number.trim(),
            floor_number: floor.floor_number,
        })),
    );

    return prisma.$transaction(async (tx) => {
        const building = await tx.building.create({
            data: {
                code: generateBuildingCode(data.city),

                name: data.name.trim(),

                description:
                    data.description?.trim() || null,

                cover_image_url:
                    data.cover_image_url || null,

                city: data.city.trim(),

                neighborhood: data.neighborhood.trim(),

                street_address: data.street.trim(),

                building_number:
                    data.building_number?.trim() || null,

                postal_code:
                    data.postal_code?.trim() || null,

                latitude: data.latitude,

                longitude: data.longitude,

                monthly_fee: data.monthly_fee,

                created_by: userId,

                // Apartments

                apartments: {
                    create: apartments,
                },

                // Creator membership

                members: {
                    create: {
                        user_id: userId,

                        role: data.role,

                        status: "active",

                        notificationPreference: {
                            create: {},
                        },
                    },
                },
            },

            include: {
                apartments: {
                    orderBy: [
                        { floor_number: "asc" },
                        { number: "asc" },
                    ],
                },

                members: {
                    include: {
                        notificationPreference: true,
                    },
                },
            },
        });

        return building;
    });
}

// ===================================
// GET ALL BUILDINGS OF USER
// ===================================

export async function getBuildingsService(
    userId: string,
    query: BuildingQuery,
) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const where = {
        members: {
            some: {
                user_id: userId,
                status: "active" as const,
            },
        },
    };

    const [buildings, total] = await prisma.$transaction([
        prisma.building.findMany({
            where,

            skip: (page - 1) * limit,

            take: limit,

            orderBy: {
                created_at: "desc",
            },

            include: {
                _count: {
                    select: {
                        apartments: true,
                        members: true,
                    },
                },
            },
        }),

        prisma.building.count({ where }),
    ]);

    return {
        buildings,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
}

// ===================================
// GET BUILDING DETAILS
// ===================================

export async function getBuildingByIdService(
    buildingId: string,
    userId: string,
) {
    return prisma.building.findFirst({
        where: {
            id: buildingId,

            members: {
                some: {
                    user_id: userId,
                    status: "active",
                },
            },
        },

        include: {
            apartments: {
                orderBy: [
                    { floor_number: "asc" },
                    { number: "asc" },
                ],
            },

            members: {
                where: {
                    status: "active",
                },

                include: {
                    notificationPreference: true,
                },
            },

            _count: {
                select: {
                    apartments: true,
                    members: true,
                },
            },
        },
    });
}

// ===================================
// DELETE BUILDING
// ===================================

export async function deleteBuildingService(
    buildingId: string,
    userId: string,
) {
    return prisma.$transaction(async (tx) => {
        const building = await tx.building.findFirst({
            where: {
                id: buildingId,
                created_by: userId,

                members: {
                    some: {
                        user_id: userId,
                        role: "owner",
                        status: "active",
                    },
                },
            },
        });

        if (!building) {
            return null;
        }

        await tx.building.delete({
            where: {
                id: buildingId,
            },
        });

        return building;
    });
}
