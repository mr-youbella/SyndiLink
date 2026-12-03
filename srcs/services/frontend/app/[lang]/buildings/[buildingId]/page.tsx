import { notFound } from "next/navigation";
import { BuildingOverview } from "@/components/workspace/building-overview";
import { isLang } from "@/lib/langs/messages";
import { mockMemberships } from "@/lib/workspace/mock-memberships";
import { getMockBuildingOverview } from "@/lib/workspace/mock-overview";
import { connection } from "next/server";

export const instant = false;

export default async function BuildingWorkspacePage({ params }: { params: Promise<{ lang: string; buildingId: string }> }) {
	const { lang, buildingId } = await params;
	const membership = mockMemberships.find(({ building }) => building.id === buildingId);

	if (!isLang(lang) || !membership)
		notFound();
	await connection();

	const data = getMockBuildingOverview(membership, new Date());

	return <BuildingOverview membership={membership} data={data} lang={lang} />;
}
