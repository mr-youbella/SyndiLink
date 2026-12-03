"use client";

import { CalendarDays, Check, Coins, CreditCard, DoorOpen, FileText, LayoutDashboard, MessageCircle, Settings, Users, Vote } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/lib/langs/language-provider";

const navigationItems = [
	{ key: "overview", path: "", icon: LayoutDashboard },
	{ key: "chat", path: "/chat", icon: MessageCircle },
	{ key: "calendar", path: "/calendar", icon: CalendarDays },
	{ key: "reports", path: "/reports", icon: FileText },
	{ key: "monthlyPayments", path: "/monthly-payments", icon: CreditCard },
	{ key: "contributions", path: "/contributions", icon: Coins },
	{ key: "polls", path: "/polls", icon: Vote },
	{ key: "apartments", path: "/apartments", icon: DoorOpen },
	{ key: "members", path: "/members", icon: Users },
	{ key: "settings", path: "/settings", icon: Settings },
] as const;

export function WorkspaceNavigation({ buildingId, onNavigate }: { buildingId: string; onNavigate?: () => void }) {
	const { lang, t } = useLanguage();
	const pathname = usePathname();
	const workspace = t.workspace;
	const navigation = workspace.navigation;

	return (
		<nav aria-label={workspace.navigationLabel}>
			<ul className="space-y-1">
				{navigationItems.map((item) => {
					const Icon = item.icon;
					const href = `/${lang}/buildings/${buildingId}${item.path}`;
					const active = pathname === href;

					return (
						<li key={item.key}>
							<Link href={href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] ${active ? "bg-[#e8efe7] font-extrabold text-[#183d35]" : "font-semibold text-[#5b6961] hover:bg-[#f7f8f4] hover:text-[#183d35]"}`}>
								<Icon aria-hidden="true" className="size-5 shrink-0" />
								<span className="min-w-0 flex-1">{navigation[item.key]}</span>
								{active && <Check aria-hidden="true" className="size-4 shrink-0" />}
							</Link>
						</li>
					);
				})}
			</ul>
		</nav>
	);
}
