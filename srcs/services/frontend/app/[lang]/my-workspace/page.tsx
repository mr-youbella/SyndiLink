import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { notFound } from "next/navigation";
import { ExploreHeader } from "@/components/explore/explore-header";
import { MyBuildings } from "@/components/workspace/my-buildings";
import { isLang, messages } from "@/lib/langs/messages";
import Link from "next/link";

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
					<div className="flex flex-col gap-2 sm:items-end">
						<Link
							href={`/${lang}/buildings/create`}
							className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#183d35] px-5 py-3 text-sm font-bold text-white hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
						>
							<Plus aria-hidden="true" className="size-5" />
							{t.explore.create}
						</Link>
					</div>
				</section>

				<MyBuildings />
			</main>
		</>
	);
}
