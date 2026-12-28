//Effectue les opérations nécessaires avec Prisma et PostgreSQL.
import { prisma } from "../../config/database.js";

import type {
	CreateBuildingBody,
	UpdateBuildingBody,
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
						role: {
							in: ["owner", "syndic"],
						},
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



// ===================================
// UPDATE BUILDING
// ===================================

export async function updateBuildingService(
	buildingId: string,
	userId: string,
	data: UpdateBuildingBody,
) {
	return prisma.$transaction(async (tx) => {

		// 1. Verify building and user permissions

		const existingBuilding = await tx.building.findFirst({
			where: {
				id: buildingId,

				members: {
					some: {
						user_id: userId,
						status: "active",
						role: {
							in: ["owner", "syndic"],
						},
					},
				},
			},
		});

		if (!existingBuilding) {
			return null;
		}

		// 2. Validate merged GPS coordinates

		const latitude =
			data.latitude === undefined
				? existingBuilding.latitude
				: data.latitude;

		const longitude =
			data.longitude === undefined
				? existingBuilding.longitude
				: data.longitude;

		if (
			(latitude === null) !==
			(longitude === null)
		) {
			throw new Error(
				"GPS_COORDINATES_MUST_BE_PROVIDED_TOGETHER",
			);
		}

		// 3. Prepare update data

		const updateData = {
			...(data.name !== undefined && {
				name: data.name.trim(),
			}),

			...(data.description !== undefined && {
				description: data.description.trim() || null,
			}),

			...(data.city !== undefined && {
				city: data.city.trim(),
			}),

			...(data.neighborhood !== undefined && {
				neighborhood: data.neighborhood.trim(),
			}),

			...(data.street !== undefined && {
				street_address: data.street.trim(),
			}),

			...(data.building_number !== undefined && {
				building_number:
					data.building_number.trim() || null,
			}),

			...(data.postal_code !== undefined && {
				postal_code:
					data.postal_code.trim() || null,
			}),

			...(data.latitude !== undefined && {
				latitude: data.latitude,
			}),

			...(data.longitude !== undefined && {
				longitude: data.longitude,
			}),

			...(data.cover_image_url !== undefined && {
				cover_image_url: data.cover_image_url,
			}),
		};

		// 4. Update building

		return tx.building.update({
			where: {
				id: buildingId,
			},

			data: updateData,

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
	});
}


// ===================================
// GET BUILDING MEMBERS
// ===================================

export async function getBuildingMembersService(
	buildingId: string,
	userId: string,
) {
	// 1. Resolve building by UUID or business code
	const UUID_REGEX =
		/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

	const building = UUID_REGEX.test(buildingId)
		? await prisma.building.findUnique({
			where: { id: buildingId },
			select: { id: true },
		})
		: await prisma.building.findFirst({
			where: { code: buildingId },
			select: { id: true },
		});

	if (!building) {
		return null;
	}

	const realBuildingId = building.id;
	// 2. Verify requester membership
	const requester = await prisma.buildingMember.findFirst({
		where: {
			building_id: realBuildingId,
			user_id: userId,
			status: "active",
		},
	});

	if (!requester) {
		return null;
	}

	// 2. Retrieve active members and their apartments

	const members = await prisma.buildingMember.findMany({
		where: {
			building_id: realBuildingId,
			status: "active",
		},
		include: {
			apartments: {
				include: {
					apartment: {
						select: {
							id: true,
							number: true,
							floor_number: true,
						},
					},
				},
			},
		},
		orderBy: {
			joined_at: "asc",
		},
	});

	// 3. Retrieve user profiles

	const userIds = members.map((member) => member.user_id);

	const profiles = await prisma.user.findMany({
		where: {
			id: {
				in: userIds,
			},
		},
		select: {
			id: true,
			first_name: true,
			last_name: true,
			username: true,
			avatar_url: true,
		},
	});

	const profileMap = new Map(
		profiles.map((profile) => [profile.id, profile]),
	);

	// 4. Combine memberships and profiles

	return members.map((member) => {
		const profile = profileMap.get(member.user_id);

		return {
			id: member.id,
			user_id: member.user_id,

			name: profile
				? `${profile.first_name} ${profile.last_name}`
				: "Unknown member",

			username: profile?.username ?? "",

			avatar_url: profile?.avatar_url ?? null,

			role: member.role,

			status: member.status,

			joined_at: member.joined_at,

			apartments: member.apartments.map(
				(item) => ({
					id: item.apartment.id,
					number: item.apartment.number,
					floor_number: item.apartment.floor_number,
				}),
			),
		};
	});
}

// ===================================
// CREATE BUILDING JOIN REQUEST
// ===================================

export async function createBuildingJoinRequestService(
        buildingIdentifier: string,
        userId: string,
) {
        // 1. Resolve building by UUID or business code

        const UUID_REGEX =
                /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

        const building = UUID_REGEX.test(buildingIdentifier)
                ? await prisma.building.findUnique({
                        where: { id: buildingIdentifier },
                        select: { id: true },
                })
                : await prisma.building.findFirst({
                        where: { code: buildingIdentifier },
                        select: { id: true },
                });

        if (!building) {
                return null;
        }

        // 2. Check existing membership and pending request

        return prisma.$transaction(async (tx) => {

                const existingMember =
                        await tx.buildingMember.findFirst({
                                where: {
                                        building_id: building.id,
                                        user_id: userId,
                                        status: "active",
                                },
                        });

                if (existingMember) {
                        return {
                                error: "ALREADY_MEMBER" as const,
                        };
                }

                const existingRequest =
                        await tx.buildingJoinRequest.findFirst({
                                where: {
                                        building_id: building.id,
                                        user_id: userId,
                                        status: "pending",
                                },
                        });

                if (existingRequest) {
                        return {
                                error: "REQUEST_ALREADY_PENDING" as const,
                        };
                }

                // 3. Create join request

                const joinRequest =
                        await tx.buildingJoinRequest.create({
                                data: {
                                        building_id: building.id,
                                        user_id: userId,
                                        status: "pending",
                                },
                                select: {
                                        id: true,
                                        building_id: true,
                                        user_id: true,
                                        status: true,
                                        created_at: true,
                                },
                        });

                return {
                        request: joinRequest,
                };
        });
}

// ===================================
// GET BUILDING JOIN REQUESTS
// ===================================

export async function getBuildingJoinRequestsService(
        buildingIdentifier: string,
        userId: string,
) {
        // 1. Resolve building by UUID or business code

        const UUID_REGEX =
                /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

        const building = UUID_REGEX.test(buildingIdentifier)
                ? await prisma.building.findUnique({
                        where: { id: buildingIdentifier },
                        select: { id: true },
                })
                : await prisma.building.findFirst({
                        where: { code: buildingIdentifier },
                        select: { id: true },
                });

        if (!building) {
                return null;
        }

        // 2. Verify that the requester is an active owner or syndic

        const requester = await prisma.buildingMember.findFirst({
                where: {
                        building_id: building.id,
                        user_id: userId,
                        status: "active",
                        role: {
                                in: ["owner", "syndic"],
                        },
                },
                select: {
                        id: true,
                },
        });

        if (!requester) {
                return {
                        error: "PERMISSION_DENIED" as const,
                };
        }

        // 3. Retrieve pending requests and requested apartments

        const requests = await prisma.buildingJoinRequest.findMany({
                where: {
                        building_id: building.id,
                        status: "pending",
                },
                include: {
                        apartments: {
                                include: {
                                        apartment: {
                                                select: {
                                                        id: true,
                                                        number: true,
                                                        floor_number: true,
                                                },
                                        },
                                },
                        },
                },
                orderBy: {
                        created_at: "desc",
                },
        });

        // 4. Retrieve applicant profiles

        const userIds = requests.map((request) => request.user_id);

        const profiles = userIds.length > 0
                ? await prisma.user.findMany({
                        where: {
                                id: {
                                        in: userIds,
                                },
                        },
                        select: {
                                id: true,
                                first_name: true,
                                last_name: true,
                                username: true,
                                avatar_url: true,
                        },
                })
                : [];

        const profileMap = new Map(
                profiles.map((profile) => [profile.id, profile]),
        );

        // 5. Combine requests and profiles

        return requests.map((request) => {
                const profile = profileMap.get(request.user_id);

                return {
                        id: request.id,
                        user_id: request.user_id,

                        name: profile
                                ? `${profile.first_name} ${profile.last_name}`
                                : "Unknown applicant",

                        username: profile?.username ?? "",
                        avatar_url: profile?.avatar_url ?? null,

                        status: request.status,
                        created_at: request.created_at,

                        apartments: request.apartments.map((item) => ({
                                id: item.apartment.id,
                                number: item.apartment.number,
                                floor_number: item.apartment.floor_number,
                        })),
                };
        });
}