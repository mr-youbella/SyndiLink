import { ArrowLeft, ShieldCheck } from "lucide-react";
import { BuildingLogo } from "@/components/ui/building-logo";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExploreHeader } from "@/components/explore/explore-header";
import { connection } from "next/server";
import { developmentUserId } from "@/lib/buildings/buildings";
import type { ExploreBuildingDetails } from "@/lib/explore/buildings";
import { isLang, messages } from "@/lib/langs/messages";
import RequestJoin from "@/components/explore/request-join";
import BuildingMap from "@/components/map/BuildingMap";

type PageProps = { params: Promise<{ lang: string; buildingId: string }> };

export const instant = false;

async function getBuilding(params: PageProps["params"]) {
	const { lang, buildingId } = await params;

	if (!isLang(lang))
		notFound();

	await connection();
	const origin = process.env.BUILDINGS_API_URL || "http://buildings:5000";
	const response = await fetch(`${origin}/api/buildings/${encodeURIComponent(buildingId)}?scope=explore`, { headers: { "x-user-id": developmentUserId }, cache: "no-store" });

	if (response.status === 404)
		notFound();

	if (!response.ok)
		throw new Error("Building could not be loaded.");

	const result: { data: ExploreBuildingDetails } = await response.json();
	const building = result.data;

	return { building, lang };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
	const { building } = await getBuilding(params);

	return { title: `${building.name} | SyndiLink`, description: building.description ?? undefined, robots: { index: true } };
}

export default async function BuildingDetailsPage({ params }: PageProps) {
	const { building, lang } = await getBuilding(params);
	const { buildingDetails, explore, loading} = messages[lang];
	const { name, city, description } = building;
	const district = building.neighborhood;
	const street = building.street_address;
	const address = [building.building_number, street].filter(Boolean).join(" ");
	const separator = lang === "ar" ? "، " : ", ";
	const apartments = building._count.apartments;
	const fields = [
		{ label: explore.city, value: city },
		{ label: buildingDetails.district, value: district },
		{ label: buildingDetails.streetAddress, value: street },
		{ label: buildingDetails.buildingNumber, value: building.building_number },
		{ label: buildingDetails.postalCode, value: building.postal_code },
		{ label: buildingDetails.totalApartments, value: apartments === undefined ? undefined : new Intl.NumberFormat(lang).format(apartments) },
	];

	return (
		<>
			<ExploreHeader lang={lang} isDirectory={false} />

			<main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-8 sm:pt-8">
				<Link href={`/${lang}/explore-buildings`} className={`mb-4 inline-flex ${lang === "ar" ? "flex-row-reverse" : ""} min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-bold text-[#245f51] hover:bg-[#dce5dd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]`}>
					<ArrowLeft aria-hidden="true" className="size-4 shrink-0" />
					{buildingDetails.back}
				</Link>

				<header className="overflow-hidden rounded-3xl border border-[#dce5dd] bg-white">
					<div className="relative grid h-48 place-items-center bg-[#dce5dd] sm:h-64">
						{building.cover_image_url ? (
							<Image src={building.cover_image_url} alt={buildingDetails.coverAlt.replace("{name}", name)} fill unoptimized sizes="(min-width: 1280px) 1216px, 100vw" className="object-cover" />
						) : (
							<div aria-hidden="true" className="grid size-24 place-items-center rounded-3xl border border-white bg-white/50 text-[#245f51]">
								<BuildingLogo className="size-14" />
							</div>
						)}
					</div>

					<div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-7">
						<h1 id="building-title" tabIndex={-1} className="min-w-0 wrap-break-word text-2xl font-extrabold text-[#183d35] sm:text-4xl"><bdi>{name}</bdi></h1>
						<p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#5b6961]">
							{explore.buildingId}
							<bdi dir="ltr" className="rounded-lg bg-[#dce5dd] px-2.5 py-1.5 font-mono font-bold text-[#183d35]">{building.code}</bdi>
						</p>
					</div>
				</header>

				<div className="mt-6 grid items-start gap-5 lg:grid-cols-3">
					<div className="grid min-w-0 gap-5 lg:col-span-2">
						<section className="rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-7">
							<h2 className="text-xl font-extrabold text-[#183d35]">{buildingDetails.details}</h2>
							<dl className="mt-4 grid gap-3 sm:grid-cols-2">
								{fields.filter(({ value }) => value).map(({ label, value }) => (
									<div key={label} className="min-w-0 rounded-xl bg-[#f7f8f4] px-4 py-3">
										<dt className="text-sm text-[#5b6961]">{label}</dt>
										<dd className="mt-1 wrap-break-word font-bold text-[#183d35]"><bdi>{value}</bdi></dd>
									</div>
								))}
							</dl>

							{description && (
								<div className="mt-5 border-t border-[#dce5dd] pt-5">
									<h3 className="font-extrabold text-[#183d35]">{buildingDetails.description}</h3>
									<p className="mt-2 leading-relaxed text-[#5b6961]"><bdi>{description}</bdi></p>
								</div>
							)}
						</section>

						<section className="flex items-center gap-4 rounded-2xl border border-[#dce5dd] bg-white p-5 sm:px-7">
							<div className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#dce5dd] text-[#245f51]">
								<ShieldCheck aria-hidden="true" className="size-5" />
							</div>
							<div>
								<h2 className="font-extrabold text-[#183d35]">{buildingDetails.management}</h2>
								<p className="mt-1 text-sm text-[#5b6961]">{buildingDetails.managementHint}</p>
							</div>
						</section>

						<section className="rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-7">
							<h2 className="text-xl font-extrabold text-[#183d35]">{buildingDetails.location}</h2>
							<p className="mt-2 text-sm text-[#5b6961]">
								{address && <><bdi>{address}</bdi>{separator}</>}
								<bdi>{district}</bdi>{separator}<bdi>{city}</bdi>
								{building.postal_code && <>{separator}<bdi>{building.postal_code}</bdi></>}
							</p>
							<BuildingMap latitude={building.latitude === null ? undefined : Number(building.latitude)} longitude={building.longitude === null ? undefined : Number(building.longitude)} mapUnavailable={buildingDetails.mapUnavailable} loadingMsg={loading} showMapMsg={buildingDetails.showMap} mapLocationDisclaimer={buildingDetails.mapLocationDisclaimer} />
						</section>
					</div>

					<RequestJoin key={building.id} building={building} />
				</div>
			</main>
		</>
	);
}
