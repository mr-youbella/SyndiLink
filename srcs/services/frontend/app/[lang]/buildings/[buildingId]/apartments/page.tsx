import { notFound } from "next/navigation";
import { BuildingApartments } from "@/components/apartments/building-apartments";
import { getMockBuildingApartments } from "@/lib/apartments/building-apartments.mock";
import { isLang } from "@/lib/langs/messages";
import { getBuildingWorkspace } from "@/lib/buildings/workspace";

export const instant = false

export default async function BuildingApartmentsPage({ params }: { params: Promise<{ lang: string; buildingId: string }> }) {
	const { lang, buildingId } = await params;
	const { membership } = await getBuildingWorkspace(buildingId);

	if (!isLang(lang) || !membership)
		notFound();

	return <BuildingApartments key={buildingId} membership={membership} data={getMockBuildingApartments(membership)} />;
}
