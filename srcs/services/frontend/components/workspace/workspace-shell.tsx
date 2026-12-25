"use client";

import { Dialog } from "@base-ui/react/dialog";
import { LayoutGrid, MapPin, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Brand } from "@/components/ui/brand";
import LanguageSwitcher from "@/components/ui/language-switcher";
import { cities } from "@/lib/explore/mock-buildings";
import { useLanguage } from "@/lib/langs/language-provider";
import type { WorkspaceMembership } from "@/lib/buildings/buildings";
import { BuildingSwitcher } from "./building-switcher";
import { WorkspaceNavigation } from "./workspace-navigation";

function SidebarContent({ membership, memberships, onNavigate }: { membership: WorkspaceMembership; memberships: WorkspaceMembership[]; onNavigate?: () => void }) {
	const { lang, t } = useLanguage();
	const city = Object.entries(cities).find(([key]) => key === membership.building.city)?.[1][lang] ?? membership.building.city;

	return (
		<>
			<Brand compact href={`/${lang}`} />
			<div className="mt-6"><BuildingSwitcher membership={membership} memberships={memberships} onNavigate={onNavigate} /></div>
			<p className="mb-6 mt-2 flex items-center gap-1.5 px-1 text-xs text-[#5b6961]"><MapPin aria-hidden="true" className="size-3.5 shrink-0" /><bdi>{city}</bdi></p>
			<WorkspaceNavigation buildingId={membership.building.id} onNavigate={onNavigate} />
			<div className="mt-auto border-t border-[#dce5dd] pt-4">
				<Link href={`/${lang}/my-workspace`} onClick={onNavigate} className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-[#245f51] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"><LayoutGrid aria-hidden="true" className="size-5" />{t.myBuildings.title}</Link>
			</div>
		</>
	);
}

export function WorkspaceShell({ membership, memberships, children }: { membership: WorkspaceMembership; memberships: WorkspaceMembership[]; children: ReactNode }) {
	const { lang, t } = useLanguage();
	const workspace = t.workspace;
	const { building, role } = membership;
	const city = Object.entries(cities).find(([key]) => key === building.city)?.[1][lang] ?? building.city;
	const contentId = `workspace-content-${lang}-${building.id}`;
	const [navigationOpen, setNavigationOpen] = useState(false);

	useEffect(() => {
		const desktop = window.matchMedia("(min-width: 64rem)");

		function handleDesktopChange(event: MediaQueryListEvent) {
			if (event.matches)
				setNavigationOpen(false);
		}

		desktop.addEventListener("change", handleDesktopChange);
		return () => desktop.removeEventListener("change", handleDesktopChange);
	}, []);

	return (
		<Dialog.Root open={navigationOpen} onOpenChange={setNavigationOpen}>
			<div className="min-h-svh lg:ps-72">
				<a href={`#${contentId}`} className="fixed inset-s-0 -top-24 z-70 rounded-xl bg-[#183d35] px-5 py-3 font-bold text-white focus:top-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c47e65]">{workspace.skipToContent}</a>

				<div className="fixed inset-y-0 inset-s-0 z-40 hidden w-72 flex-col overflow-y-auto border-e border-[#dce5dd] bg-white p-5 lg:flex">
					<SidebarContent membership={membership} memberships={memberships} />
				</div>

				<header className="sticky top-0 z-30 border-b border-[#dce5dd] bg-white">
					<div className="flex items-start justify-between gap-3 px-4 py-4 sm:px-6">
						<div className="flex min-w-0 items-start gap-3">
							<Dialog.Trigger aria-label={workspace.openNavigation} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl border border-[#7b8c81] text-[#183d35] hover:bg-[#e8efe7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] lg:hidden"><Menu aria-hidden="true" className="size-5" /></Dialog.Trigger>
							<div className="min-w-0">
								<h1 className="text-base font-extrabold leading-relaxed text-[#183d35] wrap-break-word sm:text-lg"><bdi>{building.name}</bdi></h1>
								<div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[#5b6961]">
									<span className="rounded-md bg-[#e8efe7] px-2 py-1 font-bold text-[#183d35]">{t.myBuildings.roles[role]}</span>
									<span><bdi>{building.district}</bdi> · <bdi>{city}</bdi></span>
								</div>
							</div>
						</div>
						<LanguageSwitcher />
					</div>
				</header>

				<main id={contentId} tabIndex={-1} className="min-w-0 px-4 py-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:px-6 sm:py-8">{children}</main>
			</div>

			<Dialog.Portal>
				<Dialog.Backdrop className="fixed inset-0 z-50 bg-[#1f2925]/45" />
				<Dialog.Popup className="fixed inset-y-0 inset-s-0 z-50 flex h-dvh w-80 max-w-full flex-col overflow-y-auto border-e border-[#dce5dd] bg-white p-5 text-[#1f2925] shadow-xl">
					<div className="mb-5 flex items-center justify-between gap-3">
						<Dialog.Title className="text-sm font-extrabold text-[#183d35]">{workspace.navigationLabel}</Dialog.Title>
						<Dialog.Close aria-label={workspace.closeNavigation} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl border border-[#7b8c81] text-[#183d35] hover:bg-[#e8efe7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"><X aria-hidden="true" className="size-5" /></Dialog.Close>
					</div>
					<Dialog.Description className="sr-only">{building.name} — {t.myBuildings.roles[role]}</Dialog.Description>
					<SidebarContent membership={membership} memberships={memberships} onNavigate={() => setNavigationOpen(false)} />
				</Dialog.Popup>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
