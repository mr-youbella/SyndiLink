import { developmentUserId } from "@/lib/buildings/buildings";

export type ExploreBuilding = {
	id: string;
	code: string;
	name: string;
	description: string | null;
	cover_image_url: string | null;
	city: string;
	neighborhood: string;
	street_address: string;
	building_number: string | null;
	postal_code: string | null;
	latitude: string | null;
	longitude: string | null;
	_count: { apartments: number };
	members: { status: "active" | "inactive" }[];
	join_requests: { status: "pending" | "accepted" | "rejected" | "cancelled" }[];
};

export type ExploreApartment = { id: string; number: string; floor_number: number };
export type ExploreBuildingDetails = ExploreBuilding & { apartments: ExploreApartment[] };

export async function fetchExploreBuildings(signal?: AbortSignal): Promise<ExploreBuilding[]> {
	const buildings: ExploreBuilding[] = [];
	const origin = process.env.NEXT_PUBLIC_BUILDINGS_WS_ORIGIN || "";
	let page = 1;
	let totalPages = 1;

	do {
		const response = await fetch(`${origin}/api/buildings/?scope=explore&page=${page}&limit=100`, { headers: { "x-user-id": developmentUserId }, cache: "no-store", signal });

		if (!response.ok)
			throw new Error(`Buildings could not be loaded (${response.status}).`);

		const result: { success: boolean; data: ExploreBuilding[]; pagination: { totalPages: number } } = await response.json();

		if (!result.success)
			throw new Error("Buildings could not be loaded.");

		buildings.push(...result.data);
		totalPages = result.pagination.totalPages;
		page += 1;
	} while (page <= totalPages);

	return buildings;
}
