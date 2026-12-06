import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BuildingChat } from "@/components/chat/building-chat";
import { getMockBuildingChat } from "@/lib/chat/mock-chat";
import { isLang, messages } from "@/lib/langs/messages";
import { mockMemberships } from "@/lib/workspace/mock-memberships";

type ChatPageProps = { params: Promise<{ lang: string; buildingId: string }> };

export const instant = false;

export async function generateMetadata({ params }: ChatPageProps): Promise<Metadata> {
	const { lang, buildingId } = await params;
	const membership = mockMemberships.find(({ building }) => building.id === buildingId);

	if (!isLang(lang) || !membership)
		notFound();

	return { title: `${messages[lang].chat.title} | ${membership.building.name} | SyndiLink`, robots: { index: false } };
}

export default async function BuildingChatPage({ params }: ChatPageProps) {
	const { lang, buildingId } = await params;
	const membership = mockMemberships.find(({ building }) => building.id === buildingId);

	if (!isLang(lang) || !membership)
		notFound();

	return <BuildingChat key={buildingId} building={membership.building} data={getMockBuildingChat(membership, lang)} />;
}
