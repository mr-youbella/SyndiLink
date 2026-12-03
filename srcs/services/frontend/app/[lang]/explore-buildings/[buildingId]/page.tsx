import { ArrowLeft, ShieldCheck } from "lucide-react";
import { BuildingLogo } from "@/components/ui/building-logo";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExploreHeader } from "@/components/explore/explore-header";
import { cities, mockBuildings } from "@/lib/explore/mock-buildings";
import { isLang, messages } from "@/lib/langs/messages";
import RequestJoin from "@/components/explore/request-join";
import BuildingMap from "@/components/map/BuildingMap";

type PageProps = { params: Promise<{ lang: string; buildingId: string }> };

export const instant = false;

export function generateStaticParams() {
	return mockBuildings.map(({ id }) => ({ buildingId: id }));
}

async function getBuilding(params: PageProps["params"]) {
	const { lang, buildingId } = await params;

	if (!isLang(lang))
		notFound();

	const building = mockBuildings.find(({ id }) => id === buildingId);

	if (!building)
		notFound();

	return { building, lang };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
	const { building } = await getBuilding(params);

	return { title: `${building.name} | SyndiLink`, description: building.description, robots: { index: true } };
}

export default async function BuildingDetailsPage({ params }: PageProps) {
	const { building, lang } = await getBuilding(params);
	const { buildingDetails, explore, loading} = messages[lang];
	const { name, district, description } = building;
	const city = cities[building.city][lang];
	const street = building.streetAddress;
	const address = [building.buildingNumber, street].filter(Boolean).join(" ");
	const separator = lang === "ar" ? "، " : ", ";
	const apartments = building.totalApartments;
	const fields = [
		{ label: buildingDetails.creatorRole, value: buildingDetails[building.creatorRole] },
		{ label: explore.city, value: city },
		{ label: buildingDetails.district, value: district },
		{ label: buildingDetails.streetAddress, value: street },
		{ label: buildingDetails.buildingNumber, value: building.buildingNumber },
		{ label: buildingDetails.postalCode, value: building.postalCode },
		{ label: buildingDetails.totalApartments, value: apartments === undefined ? undefined : new Intl.NumberFormat(lang).format(apartments) },
	];
	const management = { syndic: buildingDetails.managedBySyndic, owner: buildingDetails.ownerManaged, unassigned: buildingDetails.noSyndic };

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
						{building.image ? (
							<Image src={building.image} alt={buildingDetails.coverAlt.replace("{name}", name)} fill loading="eager" sizes="(min-width: 1280px) 1216px, 100vw" className="object-cover" />
						) : (
							<div aria-hidden="true" className="grid size-24 place-items-center rounded-3xl border border-white bg-white/50 text-[#245f51]">
								<BuildingLogo className="size-14" />
							</div>
						)}
					</div>

					<div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-7">
						<h1 className="min-w-0 wrap-break-word text-2xl font-extrabold text-[#183d35] sm:text-4xl"><bdi>{name}</bdi></h1>
						<p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#5b6961]">
							{explore.buildingId}
							<bdi dir="ltr" className="rounded-lg bg-[#dce5dd] px-2.5 py-1.5 font-mono font-bold text-[#183d35]">{building.id}</bdi>
						</p>
					</div>
				</header>

				<div className="mt-6 grid items-start gap-5 lg:grid-cols-3">
					<RequestJoin join={buildingDetails.join} joinIntro={buildingDetails.joinIntro} request={explore.request} hidden={true} />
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
								<p className="mt-1 text-sm text-[#5b6961]">{management[building.currentManagement]}</p>
							</div>
						</section>

						<section className="rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-7">
							<h2 className="text-xl font-extrabold text-[#183d35]">{buildingDetails.location}</h2>
							<p className="mt-2 text-sm text-[#5b6961]">
								{address && <><bdi>{address}</bdi>{separator}</>}
								<bdi>{district}</bdi>{separator}<bdi>{city}</bdi>
								{building.postalCode && <>{separator}<bdi>{building.postalCode}</bdi></>}
							</p>
							<BuildingMap latitude={building.latitude} longitude={building.longitude} mapUnavailable={buildingDetails.mapUnavailable} loadingMsg={loading} showMapMsg={buildingDetails.showMap} mapLocationDisclaimer={buildingDetails.mapLocationDisclaimer} />
						</section>
					</div>

					<RequestJoin join={buildingDetails.join} joinIntro={buildingDetails.joinIntro} request={explore.request} />
				</div>
			</main>
		</>
	);
}
