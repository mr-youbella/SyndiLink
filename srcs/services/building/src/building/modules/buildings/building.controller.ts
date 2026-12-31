//Récupère les données, vérifie les informations, appelle le service et prépare la réponse HTTP.
import type {
	FastifyReply,
	FastifyRequest,
} from "fastify";

import { changeBuildingMemberRoleService, leaveBuildingService, removeBuildingMemberService } from "./building.service.js";

import {
	createBuildingRoleTransferService,
	getBuildingRoleTransfersService,
	acceptBuildingRoleTransferService,
	rejectBuildingRoleTransferService,
} from "./building.service.js";

import type {
	CreateBuildingRoleTransferBody,
	BuildingRoleTransferParams,
} from "./building.types.js";

import {
	approveBuildingJoinRequestService,
	rejectBuildingJoinRequestService,
} from "./building.service.js";
import type {
	ReviewBuildingJoinRequestParams,
} from "./building.types.js";
import {
	getBuildingJoinRequestsService,
} from "./building.service.js";

import {
	createBuildingJoinRequestService,
} from "./building.service.js";
import {
	getBuildingMembersService,
} from "./building.service.js";
import type {
	BuildingMembersParams,
} from "./building.types.js";
import { unlink } from "node:fs/promises";
import { basename, join } from "node:path";
import { randomUUID } from "node:crypto";
import {
	updateBuildingService,
} from "./building.service.js";

import {
	validateUpdateBuildingData,
} from "./building.utils.js";

import type {
	UpdateBuildingBody,
} from "./building.types.js";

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

import type {
	BuildingJoinRequestParams,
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

		const building = await getBuildingByIdService(
			request.params.id,
			userId,
			request.query.scope,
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

// ===================================
// UPDATE BUILDING
// ===================================

export async function updateBuilding(
	request: FastifyRequest<{
		Params: BuildingParams;
		Body: UpdateBuildingBody;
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

		// 1. Validate received data

		const validationError = validateUpdateBuildingData(
			request.body,
		);

		if (validationError) {
			return reply.code(400).send({
				success: false,
				message: validationError,
			});
		}

		// 2. Update building

		const building = await updateBuildingService(
			request.params.id,
			userId,
			request.body,
		);

		if (!building) {
			return reply.code(404).send({
				success: false,
				message: "Building not found or permission denied",
			});
		}

		return reply.code(200).send({
			success: true,
			message: "Building updated successfully",
			data: building,
		});

	} catch (error) {
		request.log.error(error);

		if (
			error instanceof Error &&
			error.message ===
			"GPS_COORDINATES_MUST_BE_PROVIDED_TOGETHER"
		) {
			return reply.code(400).send({
				success: false,
				message: "Latitude and longitude must be provided together",
			});
		}

		return reply.code(500).send({
			success: false,
			message: "Failed to update building",
		});
	}
}

// ===================================
// GET BUILDING MEMBERS
// ===================================

export async function getBuildingMembers(
	request: FastifyRequest<{
		Params: BuildingMembersParams;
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

		const members = await getBuildingMembersService(
			request.params.id,
			userId,
		);

		if (!members) {
			return reply.code(403).send({
				success: false,
				message: "You are not an active member of this building",
			});
		}

		return reply.code(200).send({
			success: true,
			data: members,
		});

	} catch (error) {
		request.log.error(error);

		return reply.code(500).send({
			success: false,
			message: "Failed to retrieve building members",
		});
	}
}

// ===================================
// CREATE BUILDING JOIN REQUEST
// ===================================

export async function createBuildingJoinRequest(
	request: FastifyRequest<{
		Body: BuildingJoinRequestParams;
	}>,
	reply: FastifyReply,
) {
	try {
		const userId = request.user?.id;

		if (!userId)
			return reply.code(401).send({
				success: false,
				message: "Unauthorized",
			});

		const { id, apartmentIds = [] } = request.body;

		const result = await createBuildingJoinRequestService(
			id,
			userId,
			apartmentIds,
		);

		if (!result)
			return reply.code(404).send({
				success: false,
				message: "Building not found",
			});

		if ("error" in result) {
			if (result.error === "ALREADY_MEMBER")
				return reply.code(409).send({
					success: false,
					message: "You are already a member of this building",
				});

			if (result.error === "REQUEST_ALREADY_PENDING")
				return reply.code(409).send({
					success: false,
					message: "You already have a pending join request",
				});

			return reply.code(400).send({
				success: false,
				message: "Invalid apartments",
			});
		}

		return reply.code(201).send({
			success: true,
			message: "Join request sent successfully",
			data: result.request,
		});
	} catch (error) {
		request.log.error(error);

		return reply.code(500).send({
			success: false,
			message: "Failed to send join request",
		});
	}
}

// ===================================
// GET BUILDING JOIN REQUESTS
// ===================================

export async function getBuildingJoinRequests(
	request: FastifyRequest<{
		Params: { id: string };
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

		const requests = await getBuildingJoinRequestsService(
			request.params.id,
			userId,
		);

		if (!requests) {
			return reply.code(404).send({
				success: false,
				message: "Building not found",
			});
		}

		if (!Array.isArray(requests)) {
			return reply.code(403).send({
				success: false,
				message: "Only owners and syndics can view join requests",
			});
		}

		return reply.code(200).send({
			success: true,
			data: requests,
		});

	} catch (error) {
		request.log.error(error);

		return reply.code(500).send({
			success: false,
			message: "Failed to retrieve join requests",
		});
	}
}

// ===================================
// APPROVE BUILDING JOIN REQUEST
// ===================================

export async function approveBuildingJoinRequest(
	request: FastifyRequest<{
		Params: ReviewBuildingJoinRequestParams;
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

		const { id, requestId } = request.params;

		const result = await approveBuildingJoinRequestService(
			id,
			requestId,
			userId,
		);

		if (!result) {
			return reply.code(404).send({
				success: false,
				message: "Building or join request not found",
			});
		}

		if ("error" in result) {
			switch (result.error) {
				case "PERMISSION_DENIED":
					return reply.code(403).send({
						success: false,
						message: "Only owners and syndics can approve requests",
					});

				case "REQUEST_NOT_FOUND":
					return reply.code(404).send({
						success: false,
						message: "Join request not found",
					});

				case "REQUEST_NOT_PENDING":
					return reply.code(409).send({
						success: false,
						message: "This request has already been reviewed",
					});

				case "ALREADY_MEMBER":
					return reply.code(409).send({
						success: false,
						message: "This user is already a member",
					});

				case "INVALID_APARTMENTS":
					return reply.code(400).send({
						success: false,
						message: "Invalid apartments",
					});
			}
		}

		return reply.code(200).send({
			success: true,
			message: "Join request approved successfully",
			data: result,
		});

	} catch (error) {
		request.log.error(error);

		return reply.code(500).send({
			success: false,
			message: "Failed to approve join request",
		});
	}
}


// ===================================
// REJECT BUILDING JOIN REQUEST
// ===================================

export async function rejectBuildingJoinRequest(
	request: FastifyRequest<{
		Params: ReviewBuildingJoinRequestParams;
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

		const { id, requestId } = request.params;

		const result = await rejectBuildingJoinRequestService(
			id,
			requestId,
			userId,
		);

		if (!result) {
			return reply.code(404).send({
				success: false,
				message: "Building or join request not found",
			});
		}

		if ("error" in result) {
			switch (result.error) {
				case "PERMISSION_DENIED":
					return reply.code(403).send({
						success: false,
						message: "Only owners and syndics can reject requests",
					});

				case "REQUEST_NOT_FOUND":
					return reply.code(404).send({
						success: false,
						message: "Join request not found",
					});

				case "REQUEST_NOT_PENDING":
					return reply.code(409).send({
						success: false,
						message: "This request has already been reviewed",
					});
			}
		}

		return reply.code(200).send({
			success: true,
			message: "Join request rejected successfully",
			data: result,
		});

	} catch (error) {
		request.log.error(error);

		return reply.code(500).send({
			success: false,
			message: "Failed to reject join request",
		});
	}
}

// ===================================
// CREATE BUILDING ROLE TRANSFER
// ===================================

export async function createBuildingRoleTransfer(
	request: FastifyRequest<{
		Params: { id: string };
		Body: CreateBuildingRoleTransferBody;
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

		const result = await createBuildingRoleTransferService(
			request.params.id,
			userId,
			request.body,
		);

		if (!result) {
			return reply.code(404).send({
				success: false,
				message: "Building not found",
			});
		}

		if ("error" in result) {
			const errors: Record<string, { status: number; message: string }> = {
				PERMISSION_DENIED: {
					status: 403,
					message: "You are not allowed to create this role transfer",
				},
				TARGET_NOT_FOUND: {
					status: 404,
					message: "Target member not found",
				},
				INVALID_TARGET: {
					status: 400,
					message: "You cannot transfer a role to yourself",
				},
				INVALID_TARGET_ROLE: {
					status: 400,
					message: "The target member has an invalid role",
				},
				TRANSFER_ALREADY_PENDING: {
					status: 409,
					message: "A transfer request for this role is already pending",
				},
				CURRENT_HOLDER_NOT_FOUND: {
					status: 409,
					message: "Current role holder not found",
				},
			};

			const errorCode = result.error;

			if (!errorCode || !errors[errorCode]) {
				return reply.code(400).send({
					success: false,
					message: "Invalid role transfer request",
				});
			}

			const error = errors[errorCode];

			return reply.code(error.status).send({
				success: false,
				message: error.message,
			});
		}

		return reply.code(201).send({
			success: true,
			message: "Role transfer request created successfully",
			data: result.transfer,
		});
	} catch (error) {
		request.log.error(error);

		return reply.code(500).send({
			success: false,
			message: "Failed to create role transfer request",
		});
	}
}

// ===================================
// GET BUILDING ROLE TRANSFERS
// ===================================

export async function getBuildingRoleTransfers(
	request: FastifyRequest<{
		Params: { id: string };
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

		const result = await getBuildingRoleTransfersService(
			request.params.id,
			userId,
		);

		if (!result) {
			return reply.code(404).send({
				success: false,
				message: "Building not found",
			});
		}

		if (!Array.isArray(result)) {
			return reply.code(403).send({
				success: false,
				message: "You are not an active member of this building",
			});
		}

		return reply.code(200).send({
			success: true,
			data: result,
		});
	} catch (error) {
		request.log.error(error);

		return reply.code(500).send({
			success: false,
			message: "Failed to retrieve role transfers",
		});
	}
}

// ===================================
// ACCEPT BUILDING ROLE TRANSFER
// ===================================

export async function acceptBuildingRoleTransfer(
	request: FastifyRequest<{
		Params: BuildingRoleTransferParams;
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

		const result = await acceptBuildingRoleTransferService(
			request.params.id,
			request.params.requestId,
			userId,
		);

		if (!result) {
			return reply.code(404).send({
				success: false,
				message: "Building not found",
			});
		}

		if ("error" in result) {
			const errors: Record<string, { status: number; message: string }> = {
				TRANSFER_NOT_FOUND: {
					status: 404,
					message: "Transfer request not found",
				},
				TRANSFER_NOT_PENDING: {
					status: 409,
					message: "This transfer request has already been reviewed",
				},
				PERMISSION_DENIED: {
					status: 403,
					message: "Only the target member can accept this request",
				},
				CURRENT_HOLDER_NOT_FOUND: {
					status: 409,
					message: "Current role holder not found",
				},
				STALE_TRANSFER: {
					status: 409,
					message: "This transfer request is no longer valid. Please create a new request.",
				},
			};

			const errorCode = result.error;

			if (!errorCode || !errors[errorCode]) {
				return reply.code(400).send({
					success: false,
					message: "Invalid role transfer request",
				});
			}

			const error = errors[errorCode];

			return reply.code(error.status).send({
				success: false,
				message: error.message,
			});
		}

		return reply.code(200).send({
			success: true,
			message: "Role transfer accepted successfully",
			data: result.transfer,
		});
	} catch (error) {
		request.log.error(error);

		return reply.code(500).send({
			success: false,
			message: "Failed to accept role transfer",
		});
	}
}

// ===================================
// REJECT BUILDING ROLE TRANSFER
// ===================================

export async function rejectBuildingRoleTransfer(
	request: FastifyRequest<{
		Params: BuildingRoleTransferParams;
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

		const result = await rejectBuildingRoleTransferService(
			request.params.id,
			request.params.requestId,
			userId,
		);

		if (!result) {
			return reply.code(404).send({
				success: false,
				message: "Building not found",
			});
		}

		if ("error" in result) {
			const errors: Record<string, { status: number; message: string }> = {
				TRANSFER_NOT_FOUND: {
					status: 404,
					message: "Transfer request not found",
				},
				TRANSFER_NOT_PENDING: {
					status: 409,
					message: "This transfer request has already been reviewed",
				},
				PERMISSION_DENIED: {
					status: 403,
					message: "Only the target member can reject this request",
				},
			};

			const errorCode = result.error;

			if (!errorCode || !errors[errorCode]) {
				return reply.code(400).send({
					success: false,
					message: "Invalid role transfer request",
				});
			}

			const error = errors[errorCode];

			return reply.code(error.status).send({
				success: false,
				message: error.message,
			});
		}

		return reply.code(200).send({
			success: true,
			message: "Role transfer rejected successfully",
			data: result.transfer,
		});
	} catch (error) {
		request.log.error(error);

		return reply.code(500).send({
			success: false,
			message: "Failed to reject role transfer",
		});
	}
}

export async function changeBuildingMemberRole(
    request: FastifyRequest<{
        Params: {
            id: string;
            memberId: string;
        };
        Body: {
            role: "syndic" | "owner";
            leave_building?: boolean;
        };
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

        const { id, memberId } = request.params;
        const { role, leave_building = false } = request.body;

        if (role !== "syndic" && role !== "owner") {
            return reply.code(400).send({
                success: false,
                message: "Invalid role",
            });
        }

        const result = await changeBuildingMemberRoleService(
            id,
            memberId,
            userId,
            role,
            leave_building,
        );

        if (!result) {
            return reply.code(404).send({
                success: false,
                message: "Building not found",
            });
        }

        if ("error" in result) {
            const errors: Record<
                string,
                { status: number; message: string }
            > = {
                PERMISSION_DENIED: {
                    status: 403,
                    message: "Only active owners or syndics can change roles",
                },
                MEMBER_NOT_FOUND: {
                    status: 404,
                    message: "Target member not found",
                },
                INVALID_TARGET: {
                    status: 400,
                    message: "The target must be another active resident",
                },
            };

            const error = errors[result.error];

            if (!error) {
                return reply.code(400).send({
                    success: false,
                    message: "Invalid role change request",
                });
            }

            return reply.code(error.status).send({
                success: false,
                message: error.message,
            });
        }

        return reply.code(200).send({
            success: true,
            message: "Member role updated successfully",
            data: result,
        });
    } catch (error) {
        request.log.error(error);

        return reply.code(500).send({
            success: false,
            message: "Failed to update member role",
        });
    }
}

export async function leaveBuilding(
	request: FastifyRequest<{
		Params: { id: string };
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

		const result = await leaveBuildingService(
			request.params.id,
			userId,
		);

		if (!result) {
			return reply.code(404).send({
				success: false,
				message: "Building membership not found",
			});
		}

		if ("error" in result && result.error === "LAST_MANAGER") {
			return reply.code(409).send({
				success: false,
				code: "LAST_MANAGER",
				message:
					"You cannot leave this building before transferring your role to another resident.",
			});
		}

		return reply.code(200).send({
			success: true,
			data: result,
			building_deleted: result.building_deleted,
			message: result.message,
		});
	} catch (error) {
		request.log.error(error);

		return reply.code(500).send({
			success: false,
			message: "Failed to leave building",
		});
	}
}


//remove resident
export async function removeBuildingMember(
	request: FastifyRequest<{
		Params: {
			id: string;
			userId: string;
		};
	}>,
	reply: FastifyReply,
) {
	try {
		const currentUserId = request.user?.id;

		if (!currentUserId) {
			return reply.code(401).send({
				success: false,
				message: "Unauthorized",
			});
		}

		const result = await removeBuildingMemberService(
			request.params.id,
			request.params.userId,
			currentUserId,
		);

		if (!result) {
			return reply.code(404).send({
				success: false,
				message: "Resident not found in this building.",
			});
		}

		if ("error" in result) {
			switch (result.error) {
				case "FORBIDDEN":
					return reply.code(403).send({
						success: false,
						message: "Only the owner or syndic can remove residents.",
					});

				case "NOT_RESIDENT":
					return reply.code(400).send({
						success: false,
						message: "Only residents can be removed.",
					});

				case "CANNOT_REMOVE_SELF":
					return reply.code(400).send({
						success: false,
						message: "You cannot remove yourself using this action.",
					});
			}
		}

		return reply.code(200).send({
			success: true,
			message: "Resident removed successfully.",
			data: result,
		});
	} catch (error) {
		request.log.error(error);

		return reply.code(500).send({
			success: false,
			message: "Failed to remove resident.",
		});
	}
}