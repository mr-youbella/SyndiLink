import type { BuildingRole } from "@/lib/workspace/mock-memberships";

// export const developmentUserId = "3145bcd5-e9f4-452d-afa9-6dd8e251256b";
export const developmentUserId = "3145bcd4-e9f4-452d-afa9-6dd8e251256b";

export type Building = {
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
	monthly_fee: string;
	created_by: string;
	latitude: string | null;
	longitude: string | null;
	members: { user_id: string; role: BuildingRole; status: "active" | "inactive"; joined_at: string }[];
	_count: { apartments: number; members: number };
};

export type UserBuilding = { building: Building; role: BuildingRole };

export type WorkspaceMembership = {
	building: { id: string; name: string; city: string; district: string; totalApartments?: number };
	role: BuildingRole;
};

export async function fetchUserBuildings(signal?: AbortSignal, origin = process.env.NEXT_PUBLIC_BUILDINGS_WS_ORIGIN || ""): Promise<UserBuilding[]> {
	const memberships: UserBuilding[] = [];
	const options = { headers: { "x-user-id": developmentUserId }, cache: "no-store" as const, signal };
	let page = 1;
	let totalPages = 1;

	do {
		const response = await fetch(`${origin}/api/buildings/?page=${page}&limit=100`, options);

		if (!response.ok)
			throw new Error(`Buildings request failed (${response.status}).`);

		const result: { success: boolean; data: { id: string }[]; pagination: { totalPages: number } } = await response.json();

		if (!result.success)
			throw new Error("Buildings could not be loaded.");

		const pageMemberships = await Promise.all(result.data.map(async (building) => {
			const detailResponse = await fetch(`${origin}/api/buildings/${building.id}`, options);

			if (!detailResponse.ok)
				throw new Error(`Building details request failed (${detailResponse.status}).`);

			const details: { success: boolean; data: Building } = await detailResponse.json();

			if (!details.success)
				throw new Error("Building details could not be loaded.");

			const member = details.data.members.find((member) => member.user_id === developmentUserId && member.status === "active");

			if (!member)
				throw new Error("Active building membership was not found.");

			return { building: details.data, role: member.role };
		}));

		memberships.push(...pageMemberships);
		totalPages = result.pagination.totalPages;
		page += 1;
	} while (page <= totalPages);

	return memberships;
}
