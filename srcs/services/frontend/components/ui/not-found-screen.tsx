"use client";

import { ArrowLeft, ArrowUpRight, Compass } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brand } from "@/components/ui/brand";
import { isLang, messages, type Lang } from "@/lib/langs/messages";

export function NotFoundScreen({ lang: selectedLang }: { lang?: Lang }) {
	const pathname = usePathname();
	const pathLang = pathname.split("/")[1];
	const lang = selectedLang ?? (isLang(pathLang) ? pathLang : "en");
	const t = messages[lang];
	const notFound = t.notFound;

	return (
		<div lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className="flex min-h-svh flex-col">
			<header className="border-b border-[#dce5dd] bg-white">
				<div className="mx-auto flex min-h-20 max-w-7xl items-center px-4 sm:px-8">
					<Brand compact href={`/${lang}`} />
				</div>
			</header>

			<main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-8 sm:px-8 sm:py-12">
				<div className="grid w-full overflow-hidden rounded-3xl border border-[#dce5dd] bg-white shadow-sm lg:grid-cols-2">
					<div className="px-6 py-10 sm:p-12 lg:py-16">
						<p className="text-sm font-bold text-[#5b6961]">{notFound.label}</p>
						<p aria-hidden="true" className="mt-3 text-8xl font-extrabold leading-none tracking-tight text-[#183d35] sm:text-9xl">404<span className="text-[#c47e65]">.</span></p>
						<div aria-hidden="true" className="my-7 h-1 w-12 rounded-full bg-[#c47e65]" />
						<h1 className="text-3xl font-extrabold leading-snug text-[#183d35] sm:text-4xl">{notFound.title}</h1>
						<p className="mt-4 max-w-sm text-base leading-relaxed text-[#5b6961]">{notFound.description}</p>
						<div className="mt-8 flex flex-col gap-3 sm:items-start">
							<Link href={`/${lang}`} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#183d35] px-5 py-3 text-sm font-bold text-white hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#245f51]">
								<ArrowLeft aria-hidden="true" className="size-4 shrink-0 rtl:rotate-180" />
								{notFound.home}
							</Link>
							<Link href={`/${lang}/explore-buildings`} className="flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 py-3 text-sm font-bold text-[#245f51] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#245f51]">
								<Compass aria-hidden="true" className="size-4 shrink-0" />
								{t.explore.navigation}
								<ArrowUpRight aria-hidden="true" className="size-4 shrink-0 rtl:-rotate-90" />
							</Link>
						</div>
					</div>

					<div className="relative hidden min-h-140 bg-[#dce5dd] lg:block">
						<Image src="/images/residential-hero.webp" alt={t.photoAlt} fill loading="eager" sizes="(min-width: 1152px) 544px, 50vw" className="object-cover" />
					</div>
				</div>
			</main>
		</div>
	);
}
