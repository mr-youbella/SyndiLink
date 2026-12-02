"use client";

import { Popover } from "@base-ui/react/popover";
import { Building2, Check, ChevronDown, LayoutGrid } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { useLanguage } from "@/lib/langs/language-provider";
import type { BuildingMembership } from "@/lib/workspace/mock-memberships";

export function BuildingSwitcher({ membership, memberships, onNavigate }: { membership: BuildingMembership; memberships: BuildingMembership[]; onNavigate?: () => void }) {
	const { lang, t } = useLanguage();
	const workspace = t.workspace;
	const [open, setOpen] = useState(false);
	const currentBuildingLink = useRef<HTMLAnchorElement>(null);

	function closeSwitcher() {
		setOpen(false);
		onNavigate?.();
	}

	return (
		<Popover.Root open={open} onOpenChange={setOpen}>
			<Popover.Trigger aria-label={`${workspace.switchBuilding}: ${membership.building.name}`} className="flex min-h-20 w-full cursor-pointer items-center gap-3 rounded-xl border border-[#7b8c81] bg-[#f7f8f4] px-3 py-3 text-[#183d35] hover:bg-[#e8efe7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]">
				<Building2 aria-hidden="true" className="size-5 shrink-0" />
				<span className="min-w-0 flex-1 text-start">
					<span className="block text-sm font-extrabold leading-relaxed wrap-break-word"><bdi>{membership.building.name}</bdi></span>
					<span className="mt-1 block text-xs text-[#5b6961]">{t.myBuildings.roles[membership.role]}</span>
				</span>
				<ChevronDown aria-hidden="true" className="size-4 shrink-0" />
			</Popover.Trigger>

			<Popover.Portal>
				<Popover.Positioner side="bottom" align="start" sideOffset={8} collisionPadding={12} className="z-60">
					<Popover.Popup initialFocus={currentBuildingLink} className="max-h-(--available-height) w-72 max-w-full overflow-y-auto rounded-2xl border border-[#dce5dd] bg-white p-2 text-[#1f2925] shadow-lg">
						<Popover.Title className="px-3 py-2 text-sm font-extrabold text-[#183d35]">{workspace.switchBuilding}</Popover.Title>
						<nav aria-label={workspace.switchBuilding}>
							<ul>
								{memberships.map((item) => {
									const selected = item.building.id === membership.building.id;

									return (
										<li key={item.building.id}>
											<Link ref={selected ? currentBuildingLink : undefined} href={`/${lang}/buildings/${item.building.id}`} onClick={closeSwitcher} aria-current={selected ? "page" : undefined} className={`flex min-h-14 items-center gap-3 rounded-xl px-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] ${selected ? "bg-[#e8efe7] text-[#183d35]" : "text-[#1f2925] hover:bg-[#f7f8f4]"}`}>
												<span className="min-w-0 flex-1">
													<span className="block text-sm font-bold leading-relaxed wrap-break-word"><bdi>{item.building.name}</bdi></span>
													<span className="mt-1 block text-xs text-[#5b6961]">{t.myBuildings.roles[item.role]}</span>
												</span>
												{selected && <Check aria-hidden="true" className="size-4 shrink-0" />}
											</Link>
										</li>
									);
								})}
							</ul>
							<Link href={`/${lang}/my-workspace`} onClick={closeSwitcher} className="mt-2 flex min-h-11 items-center gap-2 rounded-xl border-t border-[#dce5dd] px-3 py-3 text-sm font-extrabold text-[#245f51] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]">
								<LayoutGrid aria-hidden="true" className="size-4" />
								{t.myBuildings.title}
							</Link>
						</nav>
					</Popover.Popup>
				</Popover.Positioner>
			</Popover.Portal>
		</Popover.Root>
	);
}
