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

export interface BuildingParams {
    id: string;
}

export interface BuildingQuery {
    page?: number;
    limit?: number;
}
