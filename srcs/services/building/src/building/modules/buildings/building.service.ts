//Effectue les opérations nécessaires avec Prisma et PostgreSQL.
import { prisma } from "../../config/database.js";

import type {
	CreateBuildingBody,
	UpdateBuildingBody,
	BuildingQuery,
	CreateBuildingRoleTransferBody,
} from "./building.types.js";



import {
	generateBuildingCode,
} from "./building.utils.js";

function exploreBuildingSelect(userId: string) {
	return {
		id: true,
		code: true,
		name: true,
		description: true,
		cover_image_url: true,
		city: true,
		neighborhood: true,
		street_address: true,
		building_number: true,
		postal_code: true,
		latitude: true,
		longitude: true,
		_count: { select: { apartments: true } },
		members: { where: { user_id: userId }, select: { status: true } },
		join_requests: {
			where: { user_id: userId, status: "pending" },
			take: 1,
			select: { status: true },
		},
	} as const;
}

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

	const debugMembers = await prisma.buildingMember.findMany({
    where: {
        user_id: userId,
        status: "active",
    },
    select: {
        user_id: true,
        building_id: true,
        role: true,
        status: true,
    },
});


console.log("BUILDINGS DEBUG USER:", userId);
console.log("BUILDINGS DEBUG MEMBERS:", debugMembers);
	if (query.scope === "explore") {
		const [buildings, total] = await prisma.$transaction([
			prisma.building.findMany({
				select: exploreBuildingSelect(userId),
				skip: (page - 1) * limit,
				take: limit,
				orderBy: [{ created_at: "desc" }, { id: "desc" }],
			}),
			prisma.building.count(),
		]);

		return { buildings, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
	}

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
	scope: BuildingQuery["scope"] = "mine",
) {
	const buildingWhere = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(buildingId) ? { id: buildingId } : { code: buildingId };

	if (scope === "explore")
		return prisma.building.findUnique({
			where: buildingWhere,
			select: {
				...exploreBuildingSelect(userId),
				apartments: {
					select: { id: true, number: true, floor_number: true },
					orderBy: [{ floor_number: "asc" }, { number: "asc" }],
				},
			},
		});
	return prisma.building.findFirst({
		where: {
			...buildingWhere,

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
        await tx.$queryRaw`
            SELECT "id"
            FROM "buildings"
            WHERE "id" = ${buildingId}::uuid
            FOR UPDATE
        `;

        const building = await tx.building.findFirst({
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
	apartmentIds: string[],
) {
	const UUID_REGEX =
		/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

	const building = UUID_REGEX.test(buildingIdentifier)
		? await prisma.building.findUnique({
			where: { id: buildingIdentifier },
			select: { id: true },
		})
		: await prisma.building.findUnique({
			where: { code: buildingIdentifier },
			select: { id: true },
		});

	if (!building)
		return null;

	return prisma.$transaction(async (tx) => {

		const lockedBuildings = await tx.$queryRaw<{ id: string }[]>`SELECT "id" FROM "buildings" WHERE "id" = ${building.id}::uuid FOR UPDATE`;

		if (lockedBuildings.length === 0)
			return null;

		const existingMember = await tx.buildingMember.findFirst({
			where: {
				building_id: building.id,
				user_id: userId,
				status: "active",
			},
		});

		if (existingMember)
			return { error: "ALREADY_MEMBER" as const };

		const existingRequest = await tx.buildingJoinRequest.findFirst({
			where: {
				building_id: building.id,
				user_id: userId,
				status: "pending",
			},
		});

		if (existingRequest)
			return { error: "REQUEST_ALREADY_PENDING" as const };

		const apartmentsCount = await tx.apartment.count({
			where: {
				building_id: building.id,
				id: { in: apartmentIds },
			},
		});

		if (apartmentsCount !== apartmentIds.length)
			return { error: "INVALID_APARTMENTS" as const };

		const joinRequest = await tx.buildingJoinRequest.create({
			data: {
				building_id: building.id,
				user_id: userId,
				status: "pending",
				apartments: {
					create: apartmentIds.map((apartmentId) => ({
						apartment_id: apartmentId,
					})),
				},
			},
			include: {
				apartments: true,
			},
		});

		return { request: joinRequest };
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

// ===================================
// APPROVE BUILDING JOIN REQUEST
// ===================================

export async function approveBuildingJoinRequestService(
	buildingIdentifier: string,
	requestId: string,
	userId: string,
) {
	const UUID_REGEX =
		/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

	const building = UUID_REGEX.test(buildingIdentifier)
		? await prisma.building.findUnique({
			where: { id: buildingIdentifier },
			select: { id: true },
		})
		: await prisma.building.findUnique({
			where: { code: buildingIdentifier },
			select: { id: true },
		});

	if (!building) return null;

	return prisma.$transaction(async (tx) => {
		// Vérifier que l'utilisateur est owner ou syndic actif.
		const requester = await tx.buildingMember.findFirst({
			where: {
				building_id: building.id,
				user_id: userId,
				status: "active",
				role: { in: ["owner", "syndic"] },
			},
		});

		if (!requester) {
			return { error: "PERMISSION_DENIED" as const };
		}

		// Verrouiller la demande pour éviter deux validations simultanées.
		const lockedRequest = await tx.$queryRaw<{ id: string }[]>`
            SELECT "id"
            FROM "building_join_requests"
            WHERE "id" = ${requestId}::uuid
              AND "building_id" = ${building.id}::uuid
            FOR UPDATE
        `;

		if (lockedRequest.length === 0) {
			return { error: "REQUEST_NOT_FOUND" as const };
		}

		const joinRequest = await tx.buildingJoinRequest.findUnique({
			where: { id: requestId },
			include: {
				apartments: {
					include: {
						apartment: {
							select: {
								id: true,
								building_id: true,
							},
						},
					},
				},
			},
		});

		if (!joinRequest || joinRequest.status !== "pending") {
			return { error: "REQUEST_NOT_PENDING" as const };
		}

		// Vérifier que les appartements appartiennent toujours à l'immeuble.
		if (
			joinRequest.apartments.some(
				(item) => item.apartment.building_id !== building.id,
			)
		) {
			return { error: "INVALID_APARTMENTS" as const };
		}

		// Chercher une ancienne adhésion éventuelle.
		let member = await tx.buildingMember.findUnique({
			where: {
				building_id_user_id: {
					building_id: building.id,
					user_id: joinRequest.user_id,
				},
			},
		});

		if (member && member.status === "active" && member.role !== "resident") {
			return { error: "ALREADY_MEMBER" as const };
		}

		if (member && member.status === "inactive") {
			member = await tx.buildingMember.update({
				where: { id: member.id },
				data: {
					role: "resident",
					status: "active",
					joined_at: new Date(),
				},
			});
		}

		if (!member) {
			member = await tx.buildingMember.create({
				data: {
					building_id: building.id,
					user_id: joinRequest.user_id,
					role: "resident",
					status: "active",
				},
			});
		}

		// Attribuer les appartements demandés.
		if (joinRequest.apartments.length > 0) {
			await tx.apartmentMember.createMany({
				data: joinRequest.apartments.map((item) => ({
					apartment_id: item.apartment_id,
					building_member_id: member.id,
				})),
				skipDuplicates: true,
			});
		}

		// Marquer la demande comme acceptée.
		const updatedRequest = await tx.buildingJoinRequest.update({
			where: { id: requestId },
			data: {
				status: "accepted",
				reviewed_by: userId,
				reviewed_at: new Date(),
			},
		});

		return {
			request: updatedRequest,
			member,
		};
	});
}


// ===================================
// REJECT BUILDING JOIN REQUEST
// ===================================

export async function rejectBuildingJoinRequestService(
	buildingIdentifier: string,
	requestId: string,
	userId: string,
) {
	const UUID_REGEX =
		/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

	const building = UUID_REGEX.test(buildingIdentifier)
		? await prisma.building.findUnique({
			where: { id: buildingIdentifier },
			select: { id: true },
		})
		: await prisma.building.findUnique({
			where: { code: buildingIdentifier },
			select: { id: true },
		});

	if (!building) return null;

	return prisma.$transaction(async (tx) => {
		const requester = await tx.buildingMember.findFirst({
			where: {
				building_id: building.id,
				user_id: userId,
				status: "active",
				role: { in: ["owner", "syndic"] },
			},
		});

		if (!requester) {
			return { error: "PERMISSION_DENIED" as const };
		}

		const lockedRequest = await tx.$queryRaw<{ id: string }[]>`
            SELECT "id"
            FROM "building_join_requests"
            WHERE "id" = ${requestId}::uuid
              AND "building_id" = ${building.id}::uuid
            FOR UPDATE
        `;

		if (lockedRequest.length === 0) {
			return { error: "REQUEST_NOT_FOUND" as const };
		}

		const joinRequest = await tx.buildingJoinRequest.findUnique({
			where: { id: requestId },
		});

		if (!joinRequest || joinRequest.status !== "pending") {
			return { error: "REQUEST_NOT_PENDING" as const };
		}

		const updatedRequest = await tx.buildingJoinRequest.update({
			where: { id: requestId },
			data: {
				status: "rejected",
				reviewed_by: userId,
				reviewed_at: new Date(),
			},
		});

		return { request: updatedRequest };
	});
}

// ===================================
// CREATE BUILDING ROLE TRANSFER
// ===================================


export async function createBuildingRoleTransferService(
    buildingIdentifier: string,
    userId: string,
    data: CreateBuildingRoleTransferBody,
) {
    const UUID_REGEX =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    const building = UUID_REGEX.test(buildingIdentifier)
        ? await prisma.building.findUnique({
              where: { id: buildingIdentifier },
              select: { id: true },
          })
        : await prisma.building.findUnique({
              where: { code: buildingIdentifier },
              select: { id: true },
          });

    if (!building) return null;

    return prisma.$transaction(async (tx) => {
        await tx.$queryRaw`
            SELECT "id"
            FROM "buildings"
            WHERE "id" = ${building.id}::uuid
            FOR UPDATE
        `;

        const requester = await tx.buildingMember.findFirst({
            where: {
                building_id: building.id,
                user_id: userId,
                status: "active",
            },
        });

        if (!requester) {
            return { error: "PERMISSION_DENIED" as const };
        }

        const currentHolder = await tx.buildingMember.findFirst({
            where: {
                building_id: building.id,
                role: data.role,
                status: "active",
            },
        });

        // Autorisations selon le rôle demandé.
        if (data.role === "syndic") {
            // Seul le propriétaire ou le syndic actuel peut transférer le syndic.
            if (
                requester.role !== "owner" &&
                !(requester.role === "syndic" &&
                  currentHolder?.id === requester.id)
            ) {
                return { error: "PERMISSION_DENIED" as const };
            }

            if (!currentHolder) {
                return { error: "CURRENT_HOLDER_NOT_FOUND" as const };
            }
        }

        if (data.role === "owner") {
            // Si un propriétaire existe, seul celui-ci peut transférer son rôle.
            if (currentHolder) {
                if (requester.id !== currentHolder.id) {
                    return { error: "PERMISSION_DENIED" as const };
                }
            } else {
                // Sans propriétaire, le syndic actif peut proposer un propriétaire.
                if (requester.role !== "syndic") {
                    return { error: "PERMISSION_DENIED" as const };
                }
            }
        }

        const newHolder = await tx.buildingMember.findFirst({
            where: {
                id: data.new_holder_id,
                building_id: building.id,
                status: "active",
            },
        });

        if (!newHolder) {
            return { error: "TARGET_NOT_FOUND" as const };
        }

        if (newHolder.id === requester.id) {
            return { error: "INVALID_TARGET" as const };
        }

        // Le destinataire doit être résident.
        if (newHolder.role !== "resident") {
            return { error: "INVALID_TARGET_ROLE" as const };
        }

        const existingRequest = await tx.buildingRoleTransfer.findFirst({
            where: {
                building_id: building.id,
                role: data.role,
                status: "pending",
            },
        });

        if (existingRequest) {
            return { error: "TRANSFER_ALREADY_PENDING" as const };
        }

        return {
            transfer: await tx.buildingRoleTransfer.create({
                data: {
                    building_id: building.id,
                    requested_by_id: userId,
                    current_holder_id: currentHolder?.id ?? null,
                    new_holder_id: newHolder.id,
                    role: data.role,
                },
            }),
        };
    });
}


// ===================================
// GET BUILDING ROLE TRANSFERS
// ===================================

export async function getBuildingRoleTransfersService(
	buildingIdentifier: string,
	userId: string,
) {
	const UUID_REGEX =
		/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

	const building = UUID_REGEX.test(buildingIdentifier)
		? await prisma.building.findUnique({
			where: { id: buildingIdentifier },
			select: { id: true },
		})
		: await prisma.building.findUnique({
			where: { code: buildingIdentifier },
			select: { id: true },
		});

	if (!building) return null;

	const member = await prisma.buildingMember.findFirst({
		where: {
			building_id: building.id,
			user_id: userId,
			status: "active",
		},
		select: { id: true },
	});

	if (!member) {
		return { error: "PERMISSION_DENIED" as const };
	}

	return prisma.buildingRoleTransfer.findMany({
		where: {
			building_id: building.id,
			OR: [
				{ requested_by_id: userId },
				{ new_holder_id: member.id },
			],
		},
		orderBy: { created_at: "desc" },
	});
}

// ===================================
// ACCEPT BUILDING ROLE TRANSFER
// ===================================


export async function acceptBuildingRoleTransferService(
    buildingIdentifier: string,
    requestId: string,
    userId: string,
) {
    const UUID_REGEX =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    const building = UUID_REGEX.test(buildingIdentifier)
        ? await prisma.building.findUnique({
              where: { id: buildingIdentifier },
              select: { id: true },
          })
        : await prisma.building.findUnique({
              where: { code: buildingIdentifier },
              select: { id: true },
          });

    if (!building) return null;

    return prisma.$transaction(async (tx) => {
        await tx.$queryRaw`
            SELECT "id"
            FROM "buildings"
            WHERE "id" = ${building.id}::uuid
            FOR UPDATE
        `;

        const transfer = await tx.buildingRoleTransfer.findFirst({
            where: {
                id: requestId,
                building_id: building.id,
            },
        });

        if (!transfer) {
            return { error: "TRANSFER_NOT_FOUND" as const };
        }

        if (transfer.status !== "pending") {
            return { error: "TRANSFER_NOT_PENDING" as const };
        }

        const newHolder = await tx.buildingMember.findFirst({
            where: {
                id: transfer.new_holder_id,
                building_id: building.id,
                user_id: userId,
                status: "active",
                role: "resident",
            },
        });

        if (!newHolder) {
            return { error: "PERMISSION_DENIED" as const };
        }

        const requester = await tx.buildingMember.findFirst({
            where: {
                building_id: building.id,
                user_id: transfer.requested_by_id,
                status: "active",
            },
        });

        if (!requester) {
            return { error: "STALE_TRANSFER" as const };
        }

        const currentHolder = transfer.current_holder_id
            ? await tx.buildingMember.findFirst({
                  where: {
                      id: transfer.current_holder_id,
                      building_id: building.id,
                      role: transfer.role,
                      status: "active",
                  },
              })
            : null;

        if (transfer.current_holder_id && !currentHolder) {
            return { error: "STALE_TRANSFER" as const };
        }

        if (transfer.role === "syndic") {
            const requesterIsOwner = requester.role === "owner";
            const requesterIsCurrentSyndic =
                requester.role === "syndic" &&
                currentHolder?.id === requester.id;

            if (!requesterIsOwner && !requesterIsCurrentSyndic) {
                return { error: "STALE_TRANSFER" as const };
            }

            if (!currentHolder) {
                return { error: "STALE_TRANSFER" as const };
            }
        }

        if (transfer.role === "owner") {
            if (currentHolder) {
                if (requester.id !== currentHolder.id) {
                    return { error: "STALE_TRANSFER" as const };
                }
            } else if (requester.role !== "syndic") {
                return { error: "STALE_TRANSFER" as const };
            }
        }

        // Libérer l'ancien titulaire, s'il existe.
        if (currentHolder) {
            await tx.buildingMember.update({
                where: { id: currentHolder.id },
                data: { role: "resident" },
            });
        }

        // Utiliser impérativement le rôle demandé dans la demande.
        await tx.buildingMember.update({
            where: { id: newHolder.id },
            data: { role: transfer.role },
        });

        return {
            transfer: await tx.buildingRoleTransfer.update({
                where: { id: transfer.id },
                data: {
                    status: "accepted",
                    reviewed_at: new Date(),
                },
            }),
        };
    });
}


// ===================================
// REJECT BUILDING ROLE TRANSFER
// ===================================

export async function rejectBuildingRoleTransferService(
	buildingIdentifier: string,
	requestId: string,
	userId: string,
) {
	const UUID_REGEX =
		/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

	const building = UUID_REGEX.test(buildingIdentifier)
		? await prisma.building.findUnique({
			where: { id: buildingIdentifier },
			select: { id: true },
		})
		: await prisma.building.findUnique({
			where: { code: buildingIdentifier },
			select: { id: true },
		});

	if (!building) return null;

	return prisma.$transaction(async (tx) => {
		const transfer = await tx.buildingRoleTransfer.findFirst({
			where: {
				id: requestId,
				building_id: building.id,
			},
		});

		if (!transfer) {
			return { error: "TRANSFER_NOT_FOUND" as const };
		}

		if (transfer.status !== "pending") {
			return { error: "TRANSFER_NOT_PENDING" as const };
		}

		const target = await tx.buildingMember.findFirst({
			where: {
				id: transfer.new_holder_id,
				building_id: building.id,
				user_id: userId,
				status: "active",
			},
		});

		if (!target) {
			return { error: "PERMISSION_DENIED" as const };
		}

		return {
			transfer: await tx.buildingRoleTransfer.update({
				where: { id: transfer.id },
				data: {
					status: "rejected",
					reviewed_at: new Date(),
				},
			}),
		};
	});
}



export async function changeBuildingMemberRoleService(
    buildingIdentifier: string,
    memberId: string,
    userId: string,
    newRole: "syndic" | "owner",
) {
    const UUID_REGEX =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    return prisma.$transaction(async (tx) => {
        // 1. Find building by UUID or public code
        const building = UUID_REGEX.test(buildingIdentifier)
            ? await tx.building.findUnique({
                  where: { id: buildingIdentifier },
                  select: { id: true },
              })
            : await tx.building.findUnique({
                  where: { code: buildingIdentifier },
                  select: { id: true },
              });

        if (!building) return null;

        // 2. Lock building to prevent concurrent role changes
        await tx.$queryRaw`
            SELECT "id"
            FROM "buildings"
            WHERE "id" = ${building.id}::uuid
            FOR UPDATE
        `;

        // 3. Verify current user is an active manager
        const currentUser = await tx.buildingMember.findFirst({
            where: {
                building_id: building.id,
                user_id: userId,
                status: "active",
                role: {
                    in: ["owner", "syndic"],
                },
            },
        });

        if (!currentUser) {
            return { error: "PERMISSION_DENIED" as const };
        }

        // 4. Find target active member
        const targetMember = await tx.buildingMember.findFirst({
            where: {
                id: memberId,
                building_id: building.id,
                status: "active",
            },
        });

        if (!targetMember) {
            return { error: "MEMBER_NOT_FOUND" as const };
        }

        // 5. Target must be another resident
        if (
            targetMember.user_id === userId
        ) {
            return { error: "INVALID_TARGET" as const };
        }

        // 6. Find the current holder of the requested role
        const currentHolder = await tx.buildingMember.findFirst({
            where: {
                building_id: building.id,
                role: newRole,
                status: "active",
            },
        });

		if (newRole === "owner" && currentHolder && currentUser.role !== "owner")
    		return { error: "PERMISSION_DENIED" as const };

		if (newRole === "syndic" && currentUser.role !== "owner" && currentHolder?.id !== currentUser.id)
    		return { error: "PERMISSION_DENIED" as const };

        // 7. Release the current role
        if (currentHolder) {
            await tx.buildingMember.update({
                where: {
                    id: currentHolder.id,
                },
                data: { role: "resident" },
            });
        }

        // 8. Assign the role directly to the selected resident
        const updatedMember = await tx.buildingMember.update({
            where: {
                id: targetMember.id,
            },
            data: {
                role: newRole,
            },
            include: {
                apartments: true,
            },
        });

        return updatedMember;
    });
}



export async function leaveBuildingService(
    buildingIdentifier: string,
    userId: string,
) {
    const UUID_REGEX =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    return prisma.$transaction(async (tx) => {
        // 1. Find building by UUID or public code
        const building = UUID_REGEX.test(buildingIdentifier)
            ? await tx.building.findUnique({
                  where: { id: buildingIdentifier },
                  select: { id: true },
              })
            : await tx.building.findUnique({
                  where: { code: buildingIdentifier },
                  select: { id: true },
              });

        if (!building) {
            return null;
        }

        const buildingId = building.id;

        // 2. Find current member
        const member = await tx.buildingMember.findUnique({
            where: {
                building_id_user_id: {
                    building_id: buildingId,
                    user_id: userId,
                },
            },
        });

        // 3. Member must exist and be active
        if (!member || member.status !== "active") {
            return null;
        }

        // 4. Count all active members
        const activeMembersCount = await tx.buildingMember.count({
            where: {
                building_id: buildingId,
                status: "active",
            },
        });

        // 5. If the only active member is the owner or syndic,
        // delete the building
        if (
            (member.role === "owner" || member.role === "syndic") &&
            activeMembersCount === 1
        ) {
            await tx.building.delete({
                where: { id: buildingId },
            });

            return {
                building_id: buildingId,
                user_id: userId,
                building_deleted: true,
                message: "You left the building and it was deleted.",
            };
        }

        // 6. Prevent the last manager from leaving
        if (member.role === "owner" || member.role === "syndic") {
            const managersCount = await tx.buildingMember.count({
                where: {
                    building_id: buildingId,
                    status: "active",
                    role: {
                        in: ["owner", "syndic"],
                    },
                },
            });

            if (managersCount <= 1) {
                return {
                    error: "LAST_MANAGER" as const,
                };
            }
        }

        // 7. Remove the member from the building
        await tx.buildingMember.delete({
            where: { id: member.id },
        });

        return {
            building_id: buildingId,
            user_id: userId,
            building_deleted: false,
            message: "You have left the building successfully.",
        };
    });
}


// Remove resident

// Remove resident
export async function removeBuildingMemberService(
    buildingCode: string,
    userIdToRemove: string,
    currentUserId: string,
) {
    return prisma.$transaction(async (tx) => {
        // 1. Retrieve building using its public code
        const building = await tx.building.findUnique({
            where: {
                code: buildingCode,
            },
            select: {
                id: true,
            },
        });

        if (!building) {
            return null;
        }

        const buildingId = building.id;

        // 2. Verify the role of the user performing the action
        const currentMember = await tx.buildingMember.findUnique({
            where: {
                building_id_user_id: {
                    building_id: buildingId,
                    user_id: currentUserId,
                },
            },
        });

        if (
            !currentMember ||
            currentMember.status !== "active" ||
            !["owner", "syndic"].includes(currentMember.role)
        ) {
            return { error: "FORBIDDEN" as const };
        }

        // 3. Find the resident to remove
        const targetMember = await tx.buildingMember.findUnique({
            where: {
                building_id_user_id: {
                    building_id: buildingId,
                    user_id: userIdToRemove,
                },
            },
        });

        if (!targetMember) {
            return null;
        }

        // 4. Only residents can be removed
        if (targetMember.role !== "resident") {
            return { error: "NOT_RESIDENT" as const };
        }

        // 5. Prevent removing yourself
        if (targetMember.user_id === currentUserId) {
            return { error: "CANNOT_REMOVE_SELF" as const };
        }

        // 6. Delete the resident
        await tx.buildingMember.delete({
            where: {
                id: targetMember.id,
            },
        });

        return {
            building_id: buildingId,
            member_id: targetMember.id,
            user_id: targetMember.user_id,
            message: "Resident removed successfully.",
        };
    });
}
