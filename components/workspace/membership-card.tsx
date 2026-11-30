import { House, KeyRound, LockKeyhole, MapPin, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { cities } from "@/lib/explore/mock-buildings";
import type { Lang, Messages } from "@/lib/langs/messages";
import type { BuildingMembership, BuildingRole } from "@/lib/workspace/mock-memberships";

const roleStyles: Record<BuildingRole, string> = {
	owner: "bg-[#183d35] text-white",
	syndic: "bg-[#dce5dd] text-[#183d35]",
	resident: "bg-[#f6e8df] text-[#794b37]",
};

const roleIcons = { owner: KeyRound, syndic: ShieldCheck, resident: House };

export function MembershipCard({ membership, lang, t }: { membership: BuildingMembership; lang: Lang; t: Messages }) {
	const { building, role } = membership;
	const RoleIcon = roleIcons[role];
	const separator = lang === "ar" ? "، " : ", ";

	return (
		<article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#dce5dd] bg-white shadow-sm">
			<div className="relative h-44 overflow-hidden bg-[#dce5dd]">
				<Image src={building.image || "/images/residential-hero.webp"} loading="eager" alt={t.buildingDetails.coverAlt.replace("{name}", building.name)} fill sizes="(min-width: 1280px) 390px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
				<span className={`absolute inset-s-4 top-4 flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-extrabold shadow-sm ${roleStyles[role]}`}>
					<RoleIcon aria-hidden="true" className="size-3.5" />
					{t.myBuildings.roles[role]}
				</span>
			</div>

			<div className="flex flex-1 flex-col p-5">
				<h3 className="text-lg font-extrabold leading-relaxed text-[#183d35]"><bdi>{building.name}</bdi></h3>
				<p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-[#5b6961]">
					<MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
					<span><bdi>{building.district}</bdi>{separator}{cities[building.city][lang]}</span>
				</p>
				<p className="mb-5 mt-4 flex flex-wrap items-center gap-2 text-xs text-[#5b6961]">
					{t.explore.buildingId}
					<span dir="ltr" className="rounded-md bg-[#f7f8f4] px-2 py-1 font-mono font-semibold text-[#245f51]">{building.id}</span>
				</p>
				<p className="mt-auto flex min-h-12 items-center justify-center gap-2 rounded-xl border border-dashed border-[#c4d4c9] bg-[#f7f8f4] px-3 py-3 text-center text-xs font-semibold leading-relaxed text-[#5b6961]">
					<LockKeyhole aria-hidden="true" className="size-4 shrink-0" />
					{t.myBuildings.workspaceUnavailable}
				</p>
			</div>
		</article>
	);
}
