import { ArrowRight, CalendarDays, CheckCircle2, Clock3, CreditCard, DoorOpen, FileText, Info, MapPin, Settings, UserPlus, Users, Vote, WalletCards, Wrench } from "lucide-react";
import Link from "next/link";
import { cities } from "@/lib/explore/mock-buildings";
import { messages, type Lang } from "@/lib/langs/messages";
import type { WorkspaceMembership } from "@/lib/buildings/buildings";
import type { BuildingOverviewData } from "@/lib/workspace/mock-overview";
import { OverviewPayments } from "./overview-payments";

const statusStyles = {
	open: "border-[#dce5dd] bg-white text-[#5b6961]",
	inProgress: "border-[#dce5dd] bg-[#f7f8f4] text-[#183d35]",
	resolved: "border-[#dce5dd] bg-[#dce5dd] text-[#183d35]",
};

const statusIcons = { open: Info, inProgress: Clock3, resolved: CheckCircle2 };
const activityIcons = { payment: CreditCard, report: FileText, member: UserPlus, event: CalendarDays };

export function BuildingOverview({ membership, data, lang }: { membership: WorkspaceMembership; data: BuildingOverviewData; lang: Lang }) {
	const t = messages[lang];
	const overview = t.overview;
	const { building, role } = membership;
	const city = Object.entries(cities).find(([key]) => key === building.city)?.[1][lang] ?? building.city;
	const buildingPath = `/${lang}/buildings/${building.id}`;
	const canManage = role === "owner" || role === "syndic";
	const number = new Intl.NumberFormat(lang);
	const money = new Intl.NumberFormat(lang, { style: "currency", currency: "MAD", currencyDisplay: "code", maximumFractionDigits: 0 });
	const date = new Intl.DateTimeFormat(lang, { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Casablanca" });
	const time = new Intl.DateTimeFormat(lang, { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Casablanca" });
	const percentage = new Intl.NumberFormat(lang, { style: "percent", maximumFractionDigits: 1 });
	const now = new Date(data.asOf).getTime();
	const recentReports = [...data.reports].sort((first, second) => new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime()).slice(0, 3);
	const upcomingEvents = data.events.filter((event) => new Date(event.startsAt).getTime() > now).sort((first, second) => new Date(first.startsAt).getTime() - new Date(second.startsAt).getTime()).slice(0, 3);
	const activePolls = data.polls.filter((poll) => new Date(poll.closesAt).getTime() > now).sort((first, second) => new Date(first.closesAt).getTime() - new Date(second.closesAt).getTime()).slice(0, 2);
	const recentActivities = [...data.activities].sort((first, second) => new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime()).slice(0, 4);
	const openReports = data.reports.filter((report) => report.status === "open").length;
	const inProgressReports = data.reports.filter((report) => report.status === "inProgress").length;
	const ownBalance = data.ownPayment ? Math.max(0, data.ownPayment.amountDue - data.ownPayment.amountPaid) : 0;
	const stats = [
		{ title: overview.apartments, value: number.format(data.totalApartments), description: overview.occupied.replace("{count}", number.format(data.occupiedApartments)), icon: DoorOpen },
		{ title: overview.residents, value: number.format(data.activeMembers), description: overview.activeMembers, icon: Users },
		{ title: canManage ? overview.collection : overview.ownBalance, value: data.payments ? money.format(data.payments.collected) : data.ownPayment ? money.format(ownBalance) : "—", description: data.payments ? overview.expectedHint.replace("{amount}", money.format(data.payments.expected)) : data.ownPayment ? overview.apartment.replace("{number}", data.ownPayment.id) : overview.noApartment, icon: WalletCards },
		{ title: overview.maintenance, value: number.format(openReports), description: `${overview.statuses.open} · ${overview.inProgressHint.replace("{count}", number.format(inProgressReports))}`, icon: Wrench },
	];

	return (
		<section aria-labelledby="overview-title" className="mx-auto max-w-7xl space-y-6">
			<div className="flex flex-wrap items-start justify-between gap-4">
				<div>
					<h2 id="overview-title" className="text-2xl font-extrabold leading-snug text-[#183d35] sm:text-3xl">{overview.title}</h2>
					<p className="mt-2 text-sm leading-relaxed text-[#5b6961]">{canManage ? overview.intro : overview.residentIntro}</p>
					<p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-relaxed text-[#5b6961]">
						<MapPin aria-hidden="true" className="size-3.5 shrink-0" /><bdi>{building.name}</bdi><span aria-hidden="true">·</span><bdi>{building.district}</bdi><span>· {city}</span><span className="rounded-md bg-[#dce5dd] px-2 py-1 font-bold text-[#183d35]">{t.myBuildings.roles[role]}</span>
					</p>
				</div>
				{canManage && <Link href={`${buildingPath}/settings`} className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#dce5dd] bg-white px-4 py-3 text-sm font-bold text-[#245f51] hover:bg-[#dce5dd] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#245f51]"><Settings aria-hidden="true" className="size-4 shrink-0" />{overview.manage}</Link>}
			</div>

			<dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{stats.map(({ title, value, description, icon: Icon }) => (
					<div key={title} className="min-w-0 rounded-2xl border border-[#dce5dd] bg-white p-5">
						<dt className="flex items-start justify-between gap-2 text-sm font-semibold text-[#5b6961]"><span>{title}</span><Icon aria-hidden="true" className="size-5 shrink-0 text-[#245f51]" /></dt>
						<dd className="mt-4 text-2xl font-extrabold text-[#183d35]"><bdi>{value}</bdi></dd>
						<dd className="mt-2 text-xs leading-relaxed text-[#5b6961]"><bdi>{description}</bdi></dd>
					</div>
				))}
			</dl>

			<div className="grid gap-5 lg:grid-cols-2">
				<OverviewPayments data={data} lang={lang} buildingId={building.id} />

				<section aria-labelledby="overview-reports-title" className="flex min-w-0 flex-col rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-6">
					<div className="flex items-start justify-between gap-3">
						<h3 id="overview-reports-title" className="font-extrabold text-[#183d35]">{overview.recentReports}</h3>
						<Wrench aria-hidden="true" className="size-5 shrink-0 text-[#245f51]" />
					</div>
					{recentReports.length > 0 ? (
						<ul className="mt-5 divide-y divide-[#dce5dd]">
							{recentReports.map((report) => {
								const StatusIcon = statusIcons[report.status];

								return (
									<li key={report.id} className="flex flex-wrap items-start justify-between gap-3 py-4 first:pt-0">
										<div className="min-w-0">
											<p className="text-sm font-bold leading-relaxed text-[#1f2925] wrap-break-word">
												<bdi>{report.title}</bdi>
											</p>
											<p className="mt-1 text-xs leading-relaxed text-[#5b6961]">
												<bdi>{report.location}</bdi>
											</p>
										</div>
										<span className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-bold ${statusStyles[report.status]}`}><StatusIcon aria-hidden="true" className="size-3.5 shrink-0" />{overview.statuses[report.status]}</span>
									</li>
								);
							})}
						</ul>
					) : <p className="py-10 text-sm leading-relaxed text-[#5b6961]">{overview.reportsEmpty}</p>}
					<div className="mt-auto pt-4">
						<Link href={`${buildingPath}/reports`} className="flex min-h-11 items-center justify-between gap-3 rounded-md border-t border-[#dce5dd] pt-4 text-sm font-bold text-[#245f51] hover:text-[#183d35] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#245f51]">{overview.viewReports}<ArrowRight aria-hidden="true" className="size-4 shrink-0 rtl:rotate-180" /></Link>
					</div>
				</section>
			</div>

			<div className="grid gap-5 lg:grid-cols-2">
				<section aria-labelledby="overview-events-title" className="flex min-w-0 flex-col rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-6">
					<div className="flex items-start justify-between gap-3">
						<h3 id="overview-events-title" className="font-extrabold text-[#183d35]">{overview.upcomingEvents}</h3>
						<CalendarDays aria-hidden="true" className="size-5 shrink-0 text-[#245f51]" />
					</div>
					<p className="mt-2 text-xs leading-relaxed text-[#5b6961]">{overview.timeZone}</p>
					{upcomingEvents.length > 0 ? (
						<ul className="mt-5 divide-y divide-[#dce5dd]">
							{upcomingEvents.map((event) => (
								<li key={event.id} className="py-4 first:pt-0">
									<p className="text-sm font-bold leading-relaxed text-[#1f2925] wrap-break-word"><bdi>{event.title}</bdi></p>
									<time dateTime={event.startsAt} className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#245f51]">
										<span>{date.format(new Date(event.startsAt))}</span>
										<span>{time.format(new Date(event.startsAt))}</span>
									</time>
									<p className="mt-1 text-xs leading-relaxed text-[#5b6961]"><bdi>{event.location}</bdi></p>
								</li>
							))}
						</ul>
					) : <p className="py-10 text-sm leading-relaxed text-[#5b6961]">{overview.eventsEmpty}</p>}
					<div className="mt-auto pt-4">
						<Link href={`${buildingPath}/calendar`} className="flex min-h-11 items-center justify-between gap-3 rounded-md border-t border-[#dce5dd] pt-4 text-sm font-bold text-[#245f51] hover:text-[#183d35] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#245f51]">{overview.viewCalendar}<ArrowRight aria-hidden="true" className="size-4 shrink-0 rtl:rotate-180" /></Link>
					</div>
				</section>

				<section aria-labelledby="overview-polls-title" className="flex min-w-0 flex-col rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-6">
					<div className="flex items-start justify-between gap-3">
						<h3 id="overview-polls-title" className="font-extrabold text-[#183d35]">{overview.activePolls}</h3>
						<Vote aria-hidden="true" className="size-5 shrink-0 text-[#245f51]" />
					</div>
					{activePolls.length > 0 ? (
						<ul className="mt-5 space-y-4">
							{activePolls.map((poll) => (
								<li key={poll.id} className="rounded-xl border border-[#dce5dd] bg-[#f7f8f4] p-4">
									<p className="text-sm font-bold leading-relaxed text-[#1f2925] wrap-break-word"><bdi>{poll.question}</bdi></p>
									<div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
										<span className="font-bold text-[#183d35]">{overview.votes.replace("{count}", number.format(poll.votes))}</span>
										<span className="text-[#5b6961]">{overview.participation.replace("{percentage}", percentage.format(poll.eligibleVoters > 0 ? poll.votes / poll.eligibleVoters : 0))}</span>
									</div>
									<p className="mt-2 text-xs leading-relaxed text-[#5b6961]">{overview.eligibleVoters.replace("{count}", number.format(poll.eligibleVoters))}</p>
									<p className="mt-3 text-xs leading-relaxed text-[#5b6961]"><time dateTime={poll.closesAt}>{overview.closes.replace("{date}", date.format(new Date(poll.closesAt)))}</time></p>
								</li>
							))}
						</ul>
					) : <div className="grid flex-1 content-center justify-items-center gap-3 py-12 text-center"><Vote aria-hidden="true" className="size-7 text-[#5b6961]" /><p className="max-w-xs text-sm leading-relaxed text-[#5b6961]">{overview.pollsEmpty}</p></div>}
					<div className="mt-auto pt-4">
						<Link href={`${buildingPath}/polls`} className="flex min-h-11 items-center justify-between gap-3 rounded-md border-t border-[#dce5dd] pt-4 text-sm font-bold text-[#245f51] hover:text-[#183d35] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#245f51]">
							{overview.viewPolls}
							<ArrowRight aria-hidden="true" className="size-4 shrink-0 rtl:rotate-180" />
						</Link>
					</div>
				</section>
			</div>

			<section aria-labelledby="overview-activity-title" className="rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-6">
				<h3 id="overview-activity-title" className="font-extrabold text-[#183d35]">{overview.recentActivity}</h3>
				{recentActivities.length > 0 ? (
					<ul className="mt-5 divide-y divide-[#dce5dd]">
						{recentActivities.map((activity) => {
							const Icon = activityIcons[activity.type];

							return (
								<li key={activity.id} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
									<span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#f7f8f4] text-[#245f51]"><Icon aria-hidden="true" className="size-4" /></span>
									<div className="min-w-0 flex-1">
										<p className="text-sm leading-relaxed text-[#1f2925]">{overview.activity[activity.type]}</p>
										<time dateTime={activity.createdAt} className="mt-1 block text-xs leading-relaxed text-[#5b6961]">{date.format(new Date(activity.createdAt))} · {time.format(new Date(activity.createdAt))}</time>
									</div>
								</li>
							);
						})}
					</ul>
				) : <p className="py-8 text-sm leading-relaxed text-[#5b6961]">{overview.activityEmpty}</p>}
			</section>
		</section>
	);
}
