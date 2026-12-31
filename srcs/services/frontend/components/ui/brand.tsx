import { BuildingLogo } from "./building-logo";

export function Brand({ compact = false, href = "#home" }: { compact?: boolean; href?: string }) {
	return (
		<a
			className={`flex shrink-0 items-center rounded-md text-2xl font-extrabold tracking-tighter focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#c47e65] ${compact ? "" : "xl:text-3xl"}`}
			href={href}
			aria-label="SyndiLink"
		>
			<BuildingLogo className="pointer-events-none size-12 sm:size-14" />
			<span>
				Syndi<span className="text-[#245f51]">Link</span>
			</span>
		</a>
	);
}
