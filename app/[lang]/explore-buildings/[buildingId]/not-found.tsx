"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/lib/langs/language-provider";
import { ExploreHeader } from "@/components/explore/explore-header";

export default function BuildingNotFound() {
	const { lang, t } = useLanguage();
	const copy = t.buildingDetails;

	return (
		<>
			<ExploreHeader lang={lang} />
			<main className="mx-auto max-w-2xl px-4 py-16">
				<div className="grid justify-items-center rounded-2xl border border-[#dce5dd] bg-white px-6 py-10 text-center">
					<h1 className="text-2xl font-extrabold text-[#183d35]">{copy.notFound}</h1>
					<p className="mt-2 leading-relaxed text-[#5b6961]">{copy.notFoundHint}</p>
					<Link href={`/${lang}/explore-buildings`} className={`mt-5 flex ${lang === "ar" ? "flex-row-reverse" : "flex-row"} items-center gap-2 rounded-xl bg-[#183d35] px-4 py-3 text-sm font-bold text-white hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]`}>
						<ArrowLeft aria-hidden="true" className="size-4 shrink-0" />
						{copy.back}
					</Link>
				</div>
			</main>
		</>
	);
}
