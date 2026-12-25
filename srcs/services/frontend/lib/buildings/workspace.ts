import { cache } from "react";
import { connection } from "next/server";
import { developmentUserId, fetchUserBuildings } from "./buildings";
import { mockMemberships, type BuildingMembership } from "@/lib/workspace/mock-memberships";

export const getBuildingWorkspace = cache(async (buildingId: string) => {
	const mockMembership = mockMemberships.find(({ building }) => building.id === buildingId);

	if (mockMembership)
		return { membership: mockMembership, memberships: mockMemberships };

	await connection();
	const origin = process.env.BUILDINGS_API_URL || "http://buildings:5000";
	const userBuildings = await fetchUserBuildings(undefined, origin);
	const memberships: BuildingMembership[] = userBuildings.map(({ building, role }) => {
		const member = building.members.find((member) => member.user_id === developmentUserId && member.status === "active");
		const creator = building.members.find((member) => member.user_id === building.created_by);

		return {
			building: {
				id: building.code,
				uuid: building.id,
				name: building.name,
				city: building.city,
				district: building.neighborhood,
				image: building.cover_image_url ?? undefined,
				creatorRole: creator?.role === "syndic" ? "syndic" : "owner",
				currentManagement: building.members.some((member) => member.role === "syndic") ? "syndic" : "owner",
				createdByUserId: building.created_by,
				streetAddress: building.street_address,
				buildingNumber: building.building_number ?? undefined,
				postalCode: building.postal_code ?? undefined,
				description: building.description ?? undefined,
				totalApartments: building._count.apartments,
				latitude: building.latitude === null ? undefined : Number(building.latitude),
				longitude: building.longitude === null ? undefined : Number(building.longitude),
			},
			role,
			membership: { status: member?.status, memberSince: member?.joined_at },
		};
	});
	const membership = memberships.find(({ building }) => building.id.toLowerCase() === buildingId.toLowerCase() || building.uuid === buildingId);

	return { membership, memberships };
});
