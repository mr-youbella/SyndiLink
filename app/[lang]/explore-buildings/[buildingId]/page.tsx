import { ArrowLeft, Building2, CirclePlus, MapPin, ShieldCheck, UsersRound } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExploreHeader } from "@/components/explore/explore-header";
import { cities, mockBuildings } from "@/lib/explore/mock-buildings";
import { isLang, messages } from "@/lib/langs/messages";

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

	return { title: `${building.name} | SyndiLink`, robots: { index: false } };
}

export default async function BuildingDetailsPage({ params }: PageProps) {
	const { building, lang } = await getBuilding(params);
	const { buildingDetails: copy, explore } = messages[lang];
	const { name, district, description } = building;
	const city = cities[building.city][lang];
	const street = building.streetAddress;
	const address = [building.buildingNumber, street].filter(Boolean).join(" ");
	const separator = lang === "ar" ? "، " : ", ";
	const apartments = building.totalApartments;
	const fields = [
		{ label: copy.creatorRole, value: copy[building.creatorRole] },
		{ label: explore.city, value: city },
		{ label: copy.district, value: district },
		{ label: copy.streetAddress, value: street },
		{ label: copy.buildingNumber, value: building.buildingNumber },
		{ label: copy.postalCode, value: building.postalCode },
		{ label: copy.totalApartments, value: apartments === undefined ? undefined : new Intl.NumberFormat(lang).format(apartments) },
	];
	const management = { syndic: copy.managedBySyndic, owner: copy.ownerManaged, unassigned: copy.noSyndic };

	return (
		<>
			<ExploreHeader lang={lang} isDirectory={false} />

			<main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-8 sm:pt-8">
				<Link href={`/${lang}/explore-buildings`} className={`mb-4 inline-flex ${lang === "ar" ? "flex-row-reverse" : ""} min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-bold text-[#245f51] hover:bg-[#dce5dd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]`}>
					<ArrowLeft aria-hidden="true" className="size-4 shrink-0" />
					{copy.back}
				</Link>

				<header className="overflow-hidden rounded-3xl border border-[#dce5dd] bg-white">
					<div className="relative grid h-48 place-items-center bg-[#dce5dd] sm:h-64">
						{building.image ? (
							<Image src={building.image} alt={copy.coverAlt.replace("{name}", name)} fill loading="eager" sizes="(min-width: 1280px) 1216px, 100vw" className="object-cover" />
						) : (
							<div aria-hidden="true" className="grid size-24 place-items-center rounded-3xl border border-white bg-white/50 text-[#245f51]">
								<Building2 className="size-14" strokeWidth={1.25} />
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
					<div className="grid min-w-0 gap-5 lg:col-span-2">
						<section className="rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-7">
							<h2 className="text-xl font-extrabold text-[#183d35]">{copy.details}</h2>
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
									<h3 className="font-extrabold text-[#183d35]">{copy.description}</h3>
									<p className="mt-2 leading-relaxed text-[#5b6961]"><bdi>{description}</bdi></p>
								</div>
							)}
						</section>

						<section className="flex items-center gap-4 rounded-2xl border border-[#dce5dd] bg-white p-5 sm:px-7">
							<div className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#dce5dd] text-[#245f51]">
								<ShieldCheck aria-hidden="true" className="size-5" />
							</div>
							<div>
								<h2 className="font-extrabold text-[#183d35]">{copy.management}</h2>
								<p className="mt-1 text-sm text-[#5b6961]">{management[building.currentManagement]}</p>
							</div>
						</section>

						<section className="rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-7">
							<h2 className="text-xl font-extrabold text-[#183d35]">{copy.location}</h2>
							<p className="mt-2 text-sm text-[#5b6961]">
								{address && <><bdi>{address}</bdi>{separator}</>}
								<bdi>{district}</bdi>{separator}<bdi>{city}</bdi>
								{building.postalCode && <>{separator}<bdi>{building.postalCode}</bdi></>}
							</p>
							<div className="mt-4 grid min-h-40 place-content-center justify-items-center gap-3 rounded-xl border border-dashed border-[#7b8c81] bg-[#f7f8f4] p-5 text-center sm:min-h-50">
								<MapPin aria-hidden="true" className="size-7 text-[#245f51]" />
								<p className="text-sm font-semibold text-[#5b6961]">{copy.mapPlaceholder}</p>
							</div>
						</section>
					</div>

					<section className="min-w-0 rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-7 lg:sticky lg:top-22">
						<div className="grid size-11 place-items-center rounded-xl bg-[#dce5dd] text-[#245f51]">
							<UsersRound aria-hidden="true" className="size-5" />
						</div>
						<h2 className="mt-4 text-xl font-extrabold text-[#183d35]">{copy.join}</h2>
						<p className="mt-2 text-sm leading-relaxed text-[#5b6961]">{copy.joinIntro}</p>
						<button className="flex w-full mt-5 min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-xl bg-[#183d35] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] [&::-webkit-details-marker]:hidden">
							{explore.request}
							<CirclePlus aria-hidden="true" className="size-4 shrink-0" />
						</button>
					</section>
				</div>
			</main>
		</>
	);
}
