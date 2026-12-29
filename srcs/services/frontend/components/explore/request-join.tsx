"use client";

import { CirclePlus, UsersRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { ExploreBuilding } from "@/lib/explore/buildings";
import { useLanguage } from "@/lib/langs/language-provider";
import { JoinBuildingDialog } from "./join-building-dialog";

export default function RequestJoin({ building }: { building: ExploreBuilding }) {
	const { lang, t } = useLanguage();
	const [currentBuilding, setCurrentBuilding] = useState(building);
	const [isOpen, setIsOpen] = useState(false);
	const isMember = currentBuilding.members.some((member) => member.status === "active");
	const isPending = currentBuilding.join_requests.some((request) => request.status === "pending");
	const actionClass = "mt-5 flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-xl bg-[#183d35] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] disabled:cursor-not-allowed disabled:bg-[#dce5dd] disabled:text-[#183d35]";

	return (
		<section className="order-first rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-7 lg:sticky lg:top-22 lg:order-last">
			<div className="grid size-11 place-items-center rounded-xl bg-[#dce5dd] text-[#245f51]"><UsersRound aria-hidden="true" className="size-5" /></div>
			<h2 className="mt-4 text-xl font-extrabold text-[#183d35]">{t.buildingDetails.join}</h2>
			<p className="mt-2 text-sm leading-relaxed text-[#5b6961]">{t.buildingDetails.joinIntro}</p>
			{isMember ? <Link href={`/${lang}/buildings/${building.code}`} className={actionClass}>{t.explore.openBuilding}</Link> : <button type="button" onClick={() => setIsOpen(true)} disabled={isPending} className={actionClass}>{isPending ? t.explore.pendingRequest : t.explore.request}<CirclePlus aria-hidden="true" className="size-4 shrink-0" /></button>}
			<p role="status" className="sr-only">{isPending ? t.explore.pendingRequest : ""}</p>
			{isOpen && <JoinBuildingDialog key={building.id} building={currentBuilding} onClose={() => setIsOpen(false)} onUpdate={setCurrentBuilding} />}
		</section>
	);
}
