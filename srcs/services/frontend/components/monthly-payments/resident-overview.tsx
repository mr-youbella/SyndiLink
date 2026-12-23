import { messages } from "@/lib/langs/messages";
import type { Locale } from "../buildings/building-settings/shared";
import {
	CUTOFF,
	RESIDENT,
	isoMonth,
	monthEntry,
	months,
	outstanding,
	totals,
	type Ledger,
} from "./payments-data";
import {
	FOCUS,
	Icon,
	MUTED,
	MetricCards,
	PANEL,
	STATUSES,
	TITLE,
	YearSelect,
} from "./payments-ui";

type ResidentOverviewProps = {
	locale: Locale;
	ledger: Ledger;
	year: number;
	setYear: (year: number) => void;
	onMonth: (month: number) => void;
	onHistory: () => void;
};

const dateLocales = {
	en: "en-GB",
	fr: "fr-FR",
	ar: "ar-MA",
} as const;

const statusKeys = {
	Paid: "paid",
	Partial: "partial",
	Unpaid: "unpaid",
	Upcoming: "upcoming",
	"No contribution": "noContribution",
} as const;

function interpolate(template: string, values: Record<string, string>) {
	return template.replace(/\{(\w+)\}/g, (placeholder, key: string) =>
		Object.prototype.hasOwnProperty.call(values, key)
			? values[key]
			: placeholder,
	);
}

export default function ResidentOverview({
	locale,
	ledger,
	year,
	setYear,
	onMonth,
	onHistory,
}: ResidentOverviewProps) {
	const dictionary = messages[locale];
	const t = dictionary.residentOverview;
	const m = t.metrics;
	const rtl = locale === "ar";
	const intlLocale = dateLocales[locale];

	const monthFormatter = new Intl.DateTimeFormat(intlLocale, {
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	});

	const dateFormatter = new Intl.DateTimeFormat(intlLocale, {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	});

	const moneyFormatter = new Intl.NumberFormat(intlLocale, {
		style: "currency",
		currency: "MAD",
	});

	const formatMoney = (cents: number) => moneyFormatter.format(cents / 100);
	const yearLabel = new Intl.NumberFormat(intlLocale, {
		useGrouping: false,
	}).format(year);

	const annual = totals(ledger, RESIDENT, year);
	const configuredRate = [...ledger.rates]
		.reverse()
		.find((rate) => rate.from <= CUTOFF + 1);

	const updatedAt = configuredRate?.updatedAt
		? new Date(configuredRate.updatedAt)
		: null;

	return (
		<div className="space-y-6" lang={locale} dir={rtl ? "rtl" : "ltr"}>
			<MetricCards
				items={[
					{
						label: m.monthlyContribution,
						amount: configuredRate?.amount ?? 0,
						hint:
							updatedAt && !Number.isNaN(updatedAt.getTime())
								? interpolate(m.lastUpdated, {
										date: dateFormatter.format(updatedAt),
									})
								: m.noChange,
					},
					{
						label: m.allYearsOutstanding,
						amount: outstanding(ledger, RESIDENT),
						hint: m.openYearlySummary,
						action: onHistory,
					},
					{
						label: interpolate(m.expected, { year: yearLabel }),
						amount: annual.expected,
						hint: m.expectedHint,
					},
					{
						label: interpolate(m.allocated, { year: yearLabel }),
						amount: annual.allocated,
						hint: m.allocatedHint,
					},
					{
						label: interpolate(m.outstanding, { year: yearLabel }),
						amount: annual.outstanding,
						hint: m.outstandingHint,
					},
				]}
			/>

			<section className={PANEL}>
				<div className="mb-6 flex flex-wrap items-start justify-between gap-3">
					<div>
						<h3 className={`text-base ${TITLE}`}>
							{interpolate(t.title, { apartment: RESIDENT })}
						</h3>
						<p className={`mt-2 text-sm leading-6 ${MUTED}`}>
							{t.description}
						</p>
					</div>
					<YearSelect year={year} setYear={setYear} />
				</div>

				<ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{months(year).map((month) => {
						const entry = monthEntry(ledger, RESIDENT, month);
						const monthLabel = monthFormatter.format(
							new Date(`${isoMonth(month)}-01T00:00:00Z`),
						);
						const [symbol, statusClass] = STATUSES[entry.status];
						const statusLabel =
							dictionary.managerOverview.statuses[statusKeys[entry.status]];
						const paid = formatMoney(entry.paid);
						const due = formatMoney(entry.fee);
						const detail = interpolate(t.monthDetails, {
							month: monthLabel,
							status: statusLabel,
							paid,
							due,
						});

						const content = (
							<>
								<span className={`block font-bold ${TITLE}`}>{monthLabel}</span>
								<span
									className={`mt-2 inline-flex flex-wrap items-center gap-2 rounded-full border px-3 py-1 text-sm ${statusClass}`}
								>
									<span aria-hidden="true">{symbol}</span>
									{statusLabel}
								</span>
								{entry.fee > 0 && (
									<span className={`mt-2 block text-sm ${MUTED}`}>
										<bdi>{paid}</bdi> / <bdi>{due}</bdi>
									</span>
								)}
							</>
						);

						return (
							<li key={month} className="min-w-0">
								{entry.fee > 0 ? (
									<button
										type="button"
										onClick={() => onMonth(month)}
										aria-label={detail}
										className={`h-full min-h-11 w-full cursor-pointer rounded-xl border border-[#e0e7e0] p-4 text-start hover:bg-[#f7f8f4] ${FOCUS}`}
									>
										{content}
									</button>
								) : (
									<div className="h-full rounded-xl border border-[#e0e7e0] p-4">
										{content}
									</div>
								)}
							</li>
						);
					})}
				</ul>

				<button
					type="button"
					onClick={onHistory}
					className={`mt-5 flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-t-lg border-t border-[#e0e7e0] pt-3 text-start text-sm font-extrabold text-[#245f51] hover:underline ${FOCUS}`}
				>
					{t.viewAllYears}
					<span className={rtl ? "rotate-180" : undefined} aria-hidden="true">
						<Icon name="arrow" />
					</span>
				</button>
			</section>
		</div>
	);
}
