"use client";

import { useId, useState } from "react";
import { messages } from "@/lib/langs/messages";
import { mockMemberships, type BuildingMembership } from "@/lib/workspace/mock-memberships";
import GeneralSettings from "./GeneralSettings";
import PersonalSettings from "./PersonalSettings";
import ResidentSettings from "./ResidentSettings";
import BuildingActions from "./BuildingActions";
import { useRouter } from "next/navigation";
import {
	muted, outline, page, primary, resolveLocale,
	type BuildingDetails,
} from "./shared";

export type { BuildingDetails } from "./shared";

type BuildingSettingsProps = {
	initialDetails: BuildingDetails;
	buildingCode: string;
	buildingId?: string;
	lang: string;
	viewer: {
		id: string;
		creatorBuilding: "syndic" | "owner" | "unassigned";
	};
	building: { createdByUserId: string };
	membership?: BuildingMembership;
};

const views = [
	["general", "General information"],
	["personal", "Membership & notifications"],
] as const;

export default function BuildingSettings({ initialDetails, buildingCode, buildingId, lang, viewer, membership }: BuildingSettingsProps) {
	const router = useRouter();
	const locale = resolveLocale(lang);
	const text = messages[locale].settings;
	const found = membership ?? mockMemberships.find((item) => item.building.id === buildingCode);
	const role = found?.role;
	const editable = role === "owner" || role === "syndic";
	const canDelete = role === "owner" || (found?.building.createdByUserId ? viewer.id === found.building.createdByUserId : viewer.creatorBuilding === "syndic");
	const canLeave = Boolean(found) && role !== "resident";

	const id = useId();
	const [saved, setSaved] = useState(initialDetails);
	const [status, setStatus] = useState("");
	const [view, setView] = useState<(typeof views)[number][0]>("general");

	if (role === "resident") {
		return (
			<ResidentSettings
				details={initialDetails}
				locale={locale}
				buildingCode={buildingCode}
				buildingId={buildingId ?? found?.building.uuid ?? ""}
				membership={found?.membership}
				onStatus={setStatus}
				onDeleted={() => router.push(`/${locale}/my-workspace`)}
			/>
		);
	}

	return (
		<section
			lang={locale}
			dir={locale === "ar" ? "rtl" : "ltr"}
			aria-labelledby={`${id}-title`}
			className={page}
		>
			<div className="mx-auto max-w-7xl space-y-5">
				<header>
					<h1 id={`${id}-title`} className="text-2xl leading-snug font-extrabold sm:text-3xl">
						{text.title}
					</h1>
					<p className={`mt-2 ${muted}`}>{text.intro}</p>
				</header>

				{editable && (
					<nav aria-label="Building settings sections" className="flex flex-wrap gap-2">
						{views.map(([key, label]) => (
							<button
								key={key}
								type="button"
								aria-pressed={view === key}
								aria-controls={`${id}-${key}`}
								onClick={() => {
									setView(key);
									setStatus("");
								}}
								className={view === key ? primary : outline}
							>
								{label}
							</button>
						))}
					</nav>
				)}

				{/* Les deux vues restent montées : le brouillon et les préférences sont conservés. */}
				<div id={`${id}-general`} hidden={editable && view !== "general"} className="space-y-5">
					<GeneralSettings
						saved={saved}
						buildingCode={buildingCode}
						buildingId={buildingId ?? found?.building.uuid}
						editable={editable}
						text={text}
						onSave={setSaved}
						onStatus={setStatus}
					/>
					{(canDelete || canLeave) && (
						<BuildingActions
							buildingId={buildingId ?? found?.building.uuid ?? ""}
							onDeleted={() => router.push(`/${locale}/my-workspace`)}
							buildingName={saved.name}
							canDelete={canDelete}
							canLeave={canLeave}
							text={text}
							onStatus={setStatus}
						/>
					)}
				</div>

				{editable && (
					<div id={`${id}-personal`} hidden={view !== "personal"}>
						<PersonalSettings
							text={text}
							locale={locale}
							role={role}
							memberSince={found?.membership?.memberSince}
						/>
					</div>
				)}

				<div
					role="status"
					className={status
						? "pointer-events-none fixed inset-x-4 bottom-4 z-30 rounded-xl border border-[#dce5dd] bg-white p-4 text-sm font-semibold shadow-lg sm:inset-s-auto sm:max-w-sm"
						: "sr-only"}
				>
					{status}
				</div>
			</div>
		</section>
	);
}
