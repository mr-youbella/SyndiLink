import { ArrowRight, House, KeyRound, MapPin, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { UserBuilding } from "@/lib/buildings/buildings";
import { type Lang, type Messages } from "@/lib/langs/messages";
import type { BuildingRole } from "@/lib/workspace/mock-memberships";
import { BuildingLogo } from "../ui/building-logo";
import { coverColors } from "@/lib/explore/cover-colors";

const roleStyles: Record<BuildingRole, string> = {
	owner: "bg-[#183d35] text-white",
	syndic: "bg-[#dce5dd] text-[#183d35]",
	resident: "bg-[#f6e8df] text-[#794b37]",
};

const roleIcons = { owner: KeyRound, syndic: ShieldCheck, resident: House };

export function MembershipCard({ membership, lang, t }: { membership: UserBuilding; lang: Lang; t: Messages }) {
	const { building, role } = membership;
	const RoleIcon = roleIcons[role];
	const separator = lang === "ar" ? "، " : ", ";
	const number = new Intl.NumberFormat(lang);
	const money = new Intl.NumberFormat(lang, { style: "currency", currency: "MAD", currencyDisplay: "code" });

	return (
		<article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#dce5dd] bg-white shadow-sm">
			<div className={`relative grid h-44 place-items-center overflow-hidden bg-linear-to-br ${coverColors[building.city.toLowerCase().trim()] ?? coverColors.casablanca}`}>
				{building.cover_image_url ? (
					<Image src={building.cover_image_url} alt={t.buildingDetails.coverAlt.replace("{name}", building.name)} unoptimized fill sizes="(min-width: 1280px) 390px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
				) : (
					<div aria-hidden="true" className="grid place-items-center">
						<div className="absolute size-56 rounded-full border border-current opacity-10" />
						<div className="absolute size-40 rounded-full border border-current opacity-15" />
						<div className="grid size-23 place-items-center rounded-3xl border border-white bg-white/45 shadow-sm">
							<BuildingLogo className="size-17" />
						</div>
					</div>
				)}
				<span className={`absolute inset-s-4 top-4 flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-extrabold shadow-sm ${roleStyles[role]}`}>
					<RoleIcon aria-hidden="true" className="size-3.5" />
					{t.myBuildings.roles[role]}
				</span>
			</div>

			<div className="flex flex-1 flex-col p-5">
				<h3 className="text-lg font-extrabold leading-relaxed text-[#183d35]"><bdi>{building.name}</bdi></h3>
				<p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-[#5b6961]">
					<MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
					<span><bdi>{building.neighborhood}</bdi>{separator}<bdi>{building.city}</bdi></span>
				</p>
				<p className="mb-5 mt-4 flex flex-wrap items-center gap-2 text-xs text-[#5b6961]">
					{t.explore.buildingId}
					<span dir="ltr" className="rounded-md bg-[#f7f8f4] px-2 py-1 font-mono font-semibold text-[#245f51]">{building.code}</span>
				</p>
				<dl className="mb-5 grid grid-cols-2 gap-3 text-sm">
					<div className="col-span-2"><dt className="text-xs text-[#5b6961]">{t.myBuildings.monthlyFee}</dt>
						<dd className="mt-1 font-bold text-[#183d35]">
							<bdi>{money.format(Number(building.monthly_fee))}</bdi>
						</dd>
					</div>
					<div>
						<dt className="text-xs text-[#5b6961]">{t.workspace.navigation.apartments}</dt>
						<dd className="mt-1 font-bold text-[#183d35]">{number.format(building._count.apartments)}</dd>
					</div>
					<div>
						<dt className="text-xs text-[#5b6961]">{t.workspace.navigation.members}</dt>
						<dd className="mt-1 font-bold text-[#183d35]">{number.format(building._count.members)}</dd>
					</div>
				</dl>
				<Link href={`/${lang}/buildings/${building.code}`} aria-label={`${t.workspace.openWorkspace} — ${building.name}`} className="mt-auto flex min-h-12 items-center justify-between gap-2 rounded-xl border border-[#c4d4c9] px-4 py-3 text-sm font-extrabold text-[#245f51] hover:border-[#245f51] hover:bg-[#f0f4ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]">
					{t.workspace.openWorkspace}
					<ArrowRight aria-hidden="true" className="size-4 shrink-0 rtl:rotate-180" />
				</Link>
			</div>
		</article>
	);
}
