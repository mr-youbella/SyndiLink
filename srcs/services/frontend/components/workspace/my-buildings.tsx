"use client";

import { Compass, Plus, Search, SearchX } from "lucide-react";
import { BuildingLogo } from "@/components/ui/building-logo";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchUserBuildings, type UserBuilding } from "@/lib/buildings/buildings";
import { useLanguage } from "@/lib/langs/language-provider";
import type { BuildingRole } from "@/lib/workspace/mock-memberships";
import { MembershipCard } from "./membership-card";

const filters = ["all", "owner", "syndic", "resident"] as const;

export function searchText(text: string) {
	return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u064b-\u065f]/g, "").replace(/ى/g, "ي").replace(/[^a-z0-9\u0621-\u064a]/g, " ");
}

export function MyBuildings() {
	const { lang, t } = useLanguage();
	const copy = t.myBuildings;
	const [memberships, setMemberships] = useState<UserBuilding[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [hasError, setHasError] = useState(false);
	const [query, setQuery] = useState("");
	const [role, setRole] = useState<BuildingRole | "all">("all");
	const terms = searchText(query).trim().split(/\s+/).filter(Boolean);
	const visibleMemberships = memberships.filter(({ building, role: buildingRole }) => {
		if (role !== "all" && buildingRole !== role)
			return false;

		const text = searchText([building.name, building.code, building.neighborhood, building.city, building.street_address].join(" "));

		return terms.every((term) => text.includes(term));
	});
	const resultCount = visibleMemberships.length === 1 ? t.explore.oneResult : t.explore.resultCount.replace("{count}", visibleMemberships.length.toString());

	useEffect(() => {
		const controller = new AbortController();

		fetchUserBuildings(controller.signal)
			.then(setMemberships)
			.catch(() => {
				if (!controller.signal.aborted)
					setHasError(true);
			})
			.finally(() => {
				if (!controller.signal.aborted)
					setIsLoading(false);
			});

		return () => controller.abort();
	}, []);

	function clearFilters() {
		setQuery("");
		setRole("all");
		document.getElementById("my-buildings-search")?.focus();
	}

	if (isLoading)
		return <p role="status" className="mt-8 rounded-2xl border border-[#dce5dd] bg-white p-6 text-sm text-[#5b6961]">{copy.loading}</p>;

	if (hasError)
		return (
			<div className="mt-8 rounded-2xl border border-[#dce5dd] bg-white p-6">
				<p role="alert" className="text-sm text-[#5b6961]">{copy.loadError}</p>
				<button type="button" onClick={() => window.location.reload()} className="mt-4 min-h-11 cursor-pointer rounded-xl border border-[#7b8c81] px-4 py-2 text-sm font-bold text-[#245f51] hover:bg-[#f0f4ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]">{t.calendar.retry}</button>
			</div>
		);

	return (
		<section aria-labelledby="my-buildings-list-title" className="mt-8">
			{memberships.length > 0 && (
				<div className="rounded-2xl border border-[#dce5dd] bg-white p-4 sm:p-5">
					<div role="search" aria-label={copy.searchLabel}>
						<label htmlFor="my-buildings-search" className="mb-2 block text-sm font-bold text-[#183d35]">{copy.searchLabel}</label>
						<div className="relative">
							<Search aria-hidden="true" className="pointer-events-none absolute inset-s-4 top-1/2 size-5 -translate-y-1/2 text-[#5b6961]" />
							<input id="my-buildings-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={copy.searchPlaceholder} className="h-12 w-full rounded-xl border border-[#7b8c81] bg-[#f7f8f4] pe-4 ps-12 text-base placeholder:text-[#5b6961] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-sm" />
						</div>
					</div>
					<div role="group" aria-label={copy.filterLabel} className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
						{filters.map((filter) => (
							<button key={filter} type="button" aria-pressed={role === filter} onClick={() => setRole(filter)} className={`min-h-11 cursor-pointer rounded-lg border px-4 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] ${role === filter ? "border-[#183d35] bg-[#183d35] text-white" : "border-[#dce5dd] bg-white text-[#5b6961] hover:bg-[#e8efe7] hover:text-[#183d35]"}`}>
								{filter === "all" ? copy.allBuildings : copy.roles[filter]}
							</button>
						))}
					</div>
				</div>
			)}

			<div className="mb-4 mt-7 flex flex-wrap items-center justify-between gap-2">
				<h2 id="my-buildings-list-title" className="text-xl font-extrabold text-[#183d35]">{copy.activeTitle}</h2>
				<p role="status" className="text-sm text-[#5b6961]">{resultCount}</p>
			</div>

			{visibleMemberships.length > 0 ? (
				<ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
					{visibleMemberships.map((membership) => (
						<li key={membership.building.id}>
							<MembershipCard membership={membership} lang={lang} t={t} />
						</li>
					))}
				</ul>
			) : (
				<div className="rounded-2xl border border-[#dce5dd] bg-white px-5 py-12 text-center sm:py-16">
					<div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#e8efe7] text-[#245f51]">
						{memberships.length === 0 ? <BuildingLogo aria-hidden="true" className="size-6" /> : <SearchX aria-hidden="true" className="size-6" />}
					</div>
					<h3 className="mt-5 text-xl font-extrabold text-[#183d35]">{memberships.length === 0 ? copy.empty : copy.noResults}</h3>
					<p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#5b6961]">{memberships.length === 0 ? copy.emptyHint : copy.noResultsHint}</p>
					<div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
						{memberships.length === 0 ? (
							<>
								<Link href={`/${lang}/explore-buildings`} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#183d35] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"><Compass aria-hidden="true" className="size-4" />{t.explore.navigation}</Link>
								<Link href={`/${lang}/buildings/create`} className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#dce5dd] bg-[#e8efe7] px-5 py-3 text-sm font-bold text-[#245f51] hover:bg-[#dce5dd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"><Plus aria-hidden="true" className="size-4" />{t.explore.create}</Link>
							</>
						) : (
							<button type="button" onClick={clearFilters} className="min-h-12 cursor-pointer rounded-xl border border-[#7b8c81] px-5 py-3 text-sm font-extrabold text-[#245f51] hover:bg-[#f0f4ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]">{t.explore.clear}</button>
						)}
					</div>
				</div>
			)}
		</section>
	);
}
