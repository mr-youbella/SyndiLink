import type { BuildingRole } from "../../../generated/prisma/client.js";


export interface FloorInput {
    floor_number: number;
    apartments: string[];
}

export interface CreateBuildingBody {
    name: string;
    description?: string;
    role: BuildingRole;

    city: string;
    neighborhood: string;
    street: string;

    building_number?: string;
    postal_code?: string;

    latitude?: number;
    longitude?: number;

    monthly_fee: number;

    cover_image_url?: string;

    floors: FloorInput[];
}

export interface UpdateBuildingBody {
    name?: string;
    description?: string;

    city?: string;
    neighborhood?: string;
    street?: string;

    building_number?: string;
    postal_code?: string;

    latitude?: number | null;
    longitude?: number | null;

    cover_image_url?: string | null;
}

export interface BuildingParams {
    id: string;
}

export interface BuildingQuery {
    scope?: "mine" | "explore";
    page?: number;
    limit?: number;
}

export interface BuildingMembersParams {
    id: string;
}

export interface BuildingJoinRequestParams {
    id: string;
	apartmentIds?: string[];
}

export interface ReviewBuildingJoinRequestParams {
    id: string;
    requestId: string;
}

export interface CreateBuildingRoleTransferBody {
    new_holder_id: string;
    role: "owner" | "syndic";
    leave_building?: boolean;
}

export interface BuildingRoleTransferParams {
    id: string;
    requestId: string;
}