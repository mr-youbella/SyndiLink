"use client";

import { Search, SearchX } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchExploreBuildings, type ExploreBuilding } from "@/lib/explore/buildings";
import { searchText } from "@/components/workspace/my-buildings";
import { JoinBuildingDialog } from "./join-building-dialog";
import { useLanguage } from "@/lib/langs/language-provider";
import { BuildingCard } from "./building-card";
import { BuildingCitySelect } from "./building-city-select";

export function BuildingDirectory() {
	const { lang, t } = useLanguage();
	const [allBuildings, setAllBuildings] = useState<ExploreBuilding[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [hasError, setHasError] = useState(false);
	const [selectedBuilding, setSelectedBuilding] = useState<ExploreBuilding | null>(null);
	const [announcement, setAnnouncement] = useState("");
	const [query, setQuery] = useState("");
	const [city, setCity] = useState("");
	const copy = t.explore;
	const terms = searchText(query).trim().split(/\s+/).filter(Boolean);

	const cityOptions = [...new Set(allBuildings.map((building) => building.city))].sort((first, second) => first.localeCompare(second, lang));
	const buildings = allBuildings.filter((building) => {
		if (city && building.city !== city)
			return false;

		const text = [
			building.code,
			building.name,
			building.city,
			building.neighborhood,
			building.street_address,
			building.description ?? "",
		].join(" ");
		const searchable = searchText(text);

		return terms.every((word) => searchable.includes(word));
	});

	const count = buildings.length;
	const resultCount = count === 1 ? copy.oneResult : copy.resultCount.replace("{count}", count.toString());

	useEffect(() => {
		const controller = new AbortController();

		fetchExploreBuildings(controller.signal)
			.then(setAllBuildings)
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

	function updateBuilding(building: ExploreBuilding) {
		setAllBuildings((current) => current.map((item) => item.id === building.id ? building : item));
		if (building.members.some((member) => member.status === "active")) {
			setAnnouncement(copy.openBuilding);
			return;
		}

		if (building.join_requests.some((request) => request.status === "pending")) {
			setAnnouncement(copy.pendingRequest);
			return;
		}

		setAnnouncement("");
	}

	function clearFilters() {
		setQuery("");
		setCity("");
		document.getElementById("building-query")?.focus();
	}

	return (
		<>
			<div role="search" aria-label={copy.searchLabel} className="mt-6 grid gap-4 rounded-2xl border border-[#dce5dd] bg-white p-4 shadow-sm sm:grid-cols-3 sm:p-5">
				<div className="sm:col-span-2">
					<label htmlFor="building-query" className="mb-2 block text-sm font-extrabold text-[#183d35]">{copy.searchLabel}</label>
					<div className="relative">
						<Search aria-hidden="true" className="pointer-events-none absolute inset-s-3 top-1/2 size-5 -translate-y-1/2 text-[#5b6961]" />
						<input id="building-query" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={copy.searchPlaceholder} className="h-12 w-full rounded-xl border border-[#7b8c81] bg-[#f7f8f4] pe-3 ps-10 text-base placeholder:text-[#5b6961] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-sm" />
					</div>
				</div>

				<BuildingCitySelect city={city} setCity={setCity} cityOptions={cityOptions} label={copy.city} allCities={copy.allCities} />
			</div>

			<section className="mt-8" aria-labelledby="building-results">
				<div className="mb-4 flex flex-wrap items-end justify-between gap-2">
					<div>
						<h2 id="building-results" tabIndex={-1} className="text-2xl font-extrabold text-[#183d35]">{copy.results}</h2>
						<p role="status" className="mt-1 text-sm text-[#5b6961]">{isLoading || hasError ? "" : resultCount}</p>
					</div>
				</div>

				{isLoading ? (
					<p role="status" className="rounded-2xl border border-[#dce5dd] bg-white p-6 text-sm text-[#5b6961]">{copy.loading}</p>
				) : hasError ? (
					<div className="rounded-2xl border border-[#dce5dd] bg-white p-6">
						<p role="alert" className="text-sm text-[#5b6961]">{copy.loadError}</p>
						<button type="button" onClick={() => window.location.reload()} className="mt-4 min-h-11 cursor-pointer rounded-lg border border-[#7b8c81] px-4 py-2 text-sm font-bold text-[#245f51] hover:bg-[#f0f4ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]">{t.calendar.retry}</button>
					</div>
				) : buildings.length > 0 ? (
					<ul role="list" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
						{buildings.map((building) => (
							<li key={building.id}>
								<BuildingCard building={building} lang={lang} t={t} onJoin={() => setSelectedBuilding(building)} />
							</li>
						))}
					</ul>
				) : (
					<div className="grid place-items-center rounded-2xl border border-[#dce5dd] bg-white px-5 py-10 text-center">
						<div className="grid size-12 place-items-center rounded-xl bg-[#e8efe7] text-[#245f51]">
							<SearchX aria-hidden="true" className="size-6" />
						</div>
						<h3 className="mt-4 text-lg font-extrabold text-[#183d35]">{copy.empty}</h3>
						<p className="mt-2 text-sm leading-relaxed text-[#5b6961]">{copy.emptyHint}</p>
						<div className="mt-5 flex flex-wrap justify-center gap-3">
							<button type="button" onClick={clearFilters} className="min-h-11 cursor-pointer rounded-lg border border-[#7b8c81] px-4 py-2 text-sm font-extrabold text-[#245f51] hover:bg-[#f0f4ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]">{copy.clear}</button>
							<Link href={`/${lang}/buildings/create`} className="flex min-h-11 items-center rounded-lg bg-[#183d35] px-4 py-2 text-sm font-extrabold text-white hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]">{copy.create}</Link>
						</div>
					</div>
				)}
			</section>
			<p role="status" className="sr-only">{announcement}</p>
			{selectedBuilding && <JoinBuildingDialog building={selectedBuilding} onClose={() => setSelectedBuilding(null)} onUpdate={updateBuilding} />}
		</>
	);
}
