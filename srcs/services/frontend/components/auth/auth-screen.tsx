import { ArrowLeft, House } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Brand } from "@/components/ui/brand";
import LanguageSwitcher from "@/components/ui/language-switcher";
import { messages, type Lang } from "@/lib/langs/messages";
import { AuthForm } from "./auth-form";

export function AuthScreen({ mode, lang }: { mode: "login" | "register"; lang: Lang }) {
	const t = messages[lang];
	const copy = t.auth;

	return (
		<div className="flex min-h-svh flex-col">
			<header className="border-b border-[#dce5dd] bg-white">
				<div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
					<Brand compact href={`/${lang}`} />
					<LanguageSwitcher />
				</div>
			</header>

			<main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-6 sm:px-8 sm:py-10 lg:py-12">
				<div className="grid w-full overflow-hidden rounded-3xl border border-[#dce5dd] bg-white shadow-sm lg:grid-cols-2">
					<aside aria-labelledby="auth-community-title" className="relative hidden min-h-160 overflow-hidden bg-[#183d35] lg:block">
						<Image src="/images/residential-hero.webp" alt={t.photoAlt} fill sizes="(min-width: 1152px) 544px, 50vw" className="object-cover" />
						<div className="absolute inset-0 bg-linear-to-t from-[#183d35] via-[#183d35]/45 to-[#183d35]/5" />
						<div className="absolute inset-x-0 bottom-0 p-10 text-white lg:p-12">
							<div className="mb-6 flex size-12 items-center justify-center rounded-2xl border border-white/30 bg-white/10"><House aria-hidden="true" className="size-6" /></div>
							<h2 id="auth-community-title" className="max-w-sm text-4xl font-extrabold leading-tight">{copy.communityTitle}</h2>
							<div aria-hidden="true" className="my-6 h-1 w-14 rounded-full bg-[#c47e65]" />
							<p className="max-w-sm text-base leading-relaxed text-white/90">{copy.communityIntro}</p>
						</div>
					</aside>

					<section aria-labelledby="auth-title" className="px-5 py-7 sm:px-10 sm:py-10 lg:px-12 lg:py-12">
						<div className="mx-auto max-w-md">
							<Link href={`/${lang}`} className="mb-8 flex w-fit items-center gap-2 rounded-md text-sm font-semibold text-[#5b6961] hover:text-[#183d35] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c47e65]">
								<ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
								{copy.back}
							</Link>
							<h1 id="auth-title" className="text-3xl font-extrabold tracking-tight text-[#183d35] sm:text-4xl">{copy[mode].title}</h1>
							<p className="mt-3 text-sm leading-relaxed text-[#5b6961]">{copy[mode].intro}</p>
							<AuthForm mode={mode} />
						</div>
					</section>
				</div>
			</main>
		</div>
	);
}
