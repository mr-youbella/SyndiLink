import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { WorkspaceShell } from "@/components/workspace/workspace-shell";
import { isLang, messages } from "@/lib/langs/messages";
import { getBuildingWorkspace } from "@/lib/buildings/workspace";

type WorkspaceParams = { lang: string; buildingId: string };

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<WorkspaceParams> }): Promise<Metadata> {
	const { lang, buildingId } = await params;
	const { membership } = await getBuildingWorkspace(buildingId);

	if (!isLang(lang) || !membership)
		notFound();

	return { title: `${membership.building.name} | SyndiLink`, description: messages[lang].workspace.description, robots: { index: false } };
}

export default async function BuildingWorkspaceLayout({ children, params }: { children: ReactNode; params: Promise<WorkspaceParams> }) {
	const { lang, buildingId } = await params;
	const { membership, memberships } = await getBuildingWorkspace(buildingId);

	if (!isLang(lang) || !membership)
		notFound();

	return <WorkspaceShell key={buildingId} membership={membership} memberships={memberships}>{children}</WorkspaceShell>;
}
