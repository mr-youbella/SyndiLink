import type { Metadata } from "next";
import { Clock3, MapPin, Plus } from "lucide-react";
import { notFound } from "next/navigation";
import { ExploreHeader } from "@/components/explore/explore-header";
import { MyBuildings } from "@/components/workspace/my-buildings";
import { cities } from "@/lib/explore/mock-buildings";
import { isLang, messages } from "@/lib/langs/messages";
import { mockMemberships, mockPendingRequests } from "@/lib/workspace/mock-memberships";
import Link from 'next/link';

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
	const { lang } = await params;

	if (!isLang(lang))
		notFound();

	const copy = messages[lang].myBuildings;

	return { title: `${copy.title} | SyndiLink`, description: copy.intro, robots: { index: false } };
}

export default async function MyWorkspacePage({ params }: PageProps) {
	const { lang } = await params;

	if (!isLang(lang))
		notFound();

	const t = messages[lang];
	const copy = t.myBuildings;

	return (
		<>
			<ExploreHeader lang={lang} isWorkspace />

			<main className="mx-auto max-w-7xl px-4 pb-16 pt-7 sm:px-8 sm:pt-10">
				<section aria-labelledby="my-buildings-title" className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
					<div>
						<h1 id="my-buildings-title" className="text-3xl font-extrabold tracking-tight text-[#183d35] sm:text-4xl">{copy.title}</h1>
						<p className="mt-3 max-w-xl text-base leading-relaxed text-[#5b6961]">{copy.intro}</p>
					</div>
					{/* <div className="flex flex-col gap-2 sm:items-end">
						<button type="button" disabled className="flex min-h-12 cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-[#dce5dd] bg-[#e8efe7] px-5 py-3 text-sm font-bold text-[#5b6961]"><Plus aria-hidden="true" className="size-5" />{t.explore.create}</button>
					</div> */}
					<div className="flex flex-col gap-2 sm:items-end">
						<Link
							href={`/${lang}/buildings/create`}
							className="inline-flex min-h-12 items-center justify-center gap-2
									rounded-xl bg-[#183d35] px-5 py-3 text-sm font-bold
									text-white hover:bg-[#245f51] focus-visible:outline-2
									focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
						>
							<Plus aria-hidden="true" className="size-5" />
							{t.explore.create}
						</Link>
					</div>
				</section>

				<MyBuildings memberships={mockMemberships} hasPendingRequests={mockPendingRequests.length > 0} />

				{mockPendingRequests.length > 0 && (
					<section aria-labelledby="pending-requests-title" className="mt-9 rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-6">
						<div className="flex items-center gap-3">
							<div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f6e8df] text-[#794b37]"><Clock3 aria-hidden="true" className="size-5" /></div>
							<h2 id="pending-requests-title" className="text-xl font-extrabold text-[#183d35]">{copy.pendingTitle}</h2>
						</div>
						<p className="mt-3 text-sm leading-relaxed text-[#5b6961]">{copy.pendingHint}</p>
						<ul className="mt-5 space-y-4">
							{mockPendingRequests.map(({ building, status }) => (
								<li key={building.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-[#dce5dd] pt-4">
									<div>
										<h3 className="font-bold text-[#183d35]"><bdi>{building.name}</bdi></h3>
										<p className="mt-1 flex items-center gap-1.5 text-sm text-[#5b6961]"><MapPin aria-hidden="true" className="size-3.5" />{cities[building.city][lang]}</p>
									</div>
									<span className="flex items-center gap-1.5 rounded-lg bg-[#f6e8df] px-3 py-2 text-xs font-bold text-[#794b37]"><Clock3 aria-hidden="true" className="size-3.5" />{copy[status]}</span>
								</li>
							))}
						</ul>
					</section>
				)}
			</main>
		</>
	);
}
