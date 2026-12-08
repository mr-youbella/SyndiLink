import { notFound } from "next/navigation";
import { BuildingApartments } from "@/components/apartments/building-apartments";
import { getMockBuildingApartments } from "@/lib/apartments/building-apartments.mock";
import { isLang } from "@/lib/langs/messages";
import { mockMemberships } from "@/lib/workspace/mock-memberships";

export const instant = false

export default async function BuildingApartmentsPage({ params }: { params: Promise<{ lang: string; buildingId: string }> }) {
	const { lang, buildingId } = await params;
	const membership = mockMemberships.find(({ building }) => building.id === buildingId);

	if (!isLang(lang) || !membership)
		notFound();

	return <BuildingApartments key={buildingId} membership={membership} data={getMockBuildingApartments(membership)} />;
}
