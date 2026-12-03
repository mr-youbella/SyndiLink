import { CirclePlus, UsersRound } from "lucide-react";

export default function RequestJoin({join, joinIntro, request, hidden = false}: {join: string, joinIntro: string, request: string, hidden?: boolean}) {
	return (
		<section className={`${hidden ? 'lg:hidden' :""} rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-7 lg:sticky lg:top-22`}>
			<div className="grid size-11 place-items-center rounded-xl bg-[#dce5dd] text-[#245f51]">
				<UsersRound aria-hidden="true" className="size-5" />
			</div>
			<h2 className="mt-4 text-xl font-extrabold text-[#183d35]">{join}</h2>
			<p className="mt-2 text-sm leading-relaxed text-[#5b6961]">{joinIntro}</p>
			<button className="flex w-full mt-5 min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-xl bg-[#183d35] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] [&::-webkit-details-marker]:hidden">
				{request}
				<CirclePlus aria-hidden="true" className="size-4 shrink-0" />
			</button>
		</section>
	)
}
