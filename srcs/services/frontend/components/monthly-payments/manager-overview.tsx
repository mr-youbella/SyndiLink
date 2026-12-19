import { useState } from "react";
import { messages } from "@/lib/langs/messages";
import {
	APARTMENTS,
	CUTOFF,
	advance,
	floorName,
	money,
	monthEntry,
	months,
	outstanding,
	sum,
	totals,
	type Ledger,
} from "./payments-data";
import {
	FIELD,
	FOCUS,
	LINK,
	MUTED,
	MetricCards,
	PANEL,
	STATUSES,
	TITLE,
	YearSelect,
} from "./payments-ui";

type Locale = "en" | "fr" | "ar";
type Filter = "all" | "outstanding" | "settled" | "advance";

type ManagerOverviewProps = {
	ledger: Ledger;
	year: number;
	setYear: (year: number) => void;
	onMonth: (apartment: string, month: number) => void;
	onHistory: (apartment: string) => void;
	locale: Locale;
};

const dateLocales = { en: "en-GB", fr: "fr-FR", ar: "ar-MA" } as const;

const filters = ["all", "outstanding", "settled", "advance"] as const;

const statusKeys = {
	Paid: "paid",
	Partial: "partial",
	Unpaid: "unpaid",
	Upcoming: "upcoming",
	"No contribution": "noContribution",
} as const;

function interpolate(
	template: string,
	values: Record<string, string | number>,
) {
	return template.replace(/\{(\w+)\}/g, (placeholder, key: string) =>
		Object.prototype.hasOwnProperty.call(values, key)
			? String(values[key])
			: placeholder,
	);
}

export default function ManagerOverview({
	ledger,
	year,
	setYear,
	onMonth,
	onHistory,
	locale,
}: ManagerOverviewProps) {
	const [query, setQuery] = useState("");
	const [filter, setFilter] = useState<Filter>("all");

	const t = messages[locale].managerOverview;
	const m = t.metrics;
	const dateLocale = dateLocales[locale];

	const shortMonth = new Intl.DateTimeFormat(dateLocale, { month: "short" });
	const fullMonth = new Intl.DateTimeFormat(dateLocale, {
		month: "long",
		year: "numeric",
	});
	const fullDate = new Intl.DateTimeFormat(dateLocale, {
		day: "numeric",
		month: "long",
		year: "numeric",
	});

	// months(year) renvoie les 12 mois dans l’ordre, de janvier à décembre.
	const columns = months(year).map((month, index) => {
		const date = new Date(year, index, 1);
		return {
			month,
			shortLabel: shortMonth.format(date),
			fullLabel: fullMonth.format(date),
		};
	});

	const annual = APARTMENTS.map((a) => totals(ledger, a.id, year));
	const search = query.trim().toLocaleLowerCase(dateLocale);

	const rows = APARTMENTS.map((a) => ({
		...a,
		floorLabel: floorName(a.floorNumber, locale),
		balance: outstanding(ledger, a.id),
	})).filter(
		(a) =>
			`${a.id} ${a.floorLabel}`
				.toLocaleLowerCase(dateLocale)
				.includes(search) &&
			(filter === "all" ||
				(filter === "outstanding" && a.balance > 0) ||
				(filter === "settled" && !a.balance) ||
				(filter === "advance" && advance(ledger, a.id) > 0)),
	);

	const configuredRate = [...ledger.rates]
		.reverse()
		.find((rate) => rate.from <= CUTOFF + 1);

	return (
		<div
			className="space-y-6"
			lang={locale}
			dir={locale === "ar" ? "rtl" : "ltr"}
		>
			<MetricCards
				items={[
					{
						label: m.monthlyContribution,
						amount: configuredRate?.amount ?? 0,
						hint: configuredRate?.updatedAt
							? interpolate(m.lastUpdated, {
									date: fullDate.format(
										new Date(configuredRate.updatedAt),
									),
								})
							: m.noChange,
					},
					{
						label: m.totalDue,
						amount: sum(annual.map((item) => item.due)),
						hint: interpolate(m.billedThrough, { year }),
					},
					{
						label: m.collectedAmount,
						amount: sum(annual.map((item) => item.paid)),
						hint: interpolate(m.allocatedToBilledMonths, { year }),
					},
					{
						label: m.outstandingBalance,
						amount: sum(annual.map((item) => item.outstanding)),
						hint: interpolate(m.futureMonthsExcluded, { year }),
					},
					{
						label: m.advancePayments,
						amount: sum(
							APARTMENTS.map((a) => advance(ledger, a.id)),
						),
						hint: m.allocatedToFutureYears,
					},
				]}
			/>

			<section className={PANEL}>
				<div className="mb-5 flex flex-wrap items-start justify-between gap-3">
					<div>
						<h3 className={TITLE}>{t.title}</h3>
						<p className={`mt-2 text-sm ${MUTED}`}>
							{t.description}
						</p>
					</div>
					<YearSelect year={year} setYear={setYear} />
				</div>

				<div className="mb-5 flex flex-col gap-3 sm:flex-row">
					<input
						className={`${FIELD} min-w-0 flex-1`}
						type="search"
						aria-label={t.searchLabel}
						placeholder={t.searchPlaceholder}
						value={query}
						onChange={(e) => setQuery(e.currentTarget.value)}
					/>
					<select
						aria-label={t.filterLabel}
						className={FIELD}
						value={filter}
						onChange={(e) =>
							setFilter(e.currentTarget.value as Filter)
						}
					>
						{filters.map((key) => (
							<option key={key} value={key}>
								{t.filters[key]}
							</option>
						))}
					</select>
				</div>

				<div
					className={`overflow-x-auto rounded-xl border border-[#e0e7e0] ${FOCUS}`}
					role="region"
					aria-label={t.tableLabel}
					tabIndex={0}
				>
					<table className="w-full min-w-252.5 text-sm">
						<thead className={`bg-[#f7f8f4] ${MUTED}`}>
							<tr>
								<th scope="col" className="p-4 text-start">
									{t.apartment}
								</th>
								{columns.map(({ month, shortLabel }) => (
									<th
										scope="col"
										key={month}
										className="px-2"
									>
										{shortLabel}
									</th>
								))}
							</tr>
						</thead>
						<tbody className="divide-y divide-[#e0e7e0]">
							{rows.map((a) => (
								<tr key={a.id}>
									<th scope="row" className="p-4 text-start">
										<button
											type="button"
											className={LINK}
											onClick={() => onHistory(a.id)}
										>
											<bdi>{a.id}</bdi>
										</button>
										<span
											className={`block font-normal ${MUTED}`}
										>
											{a.floorLabel}
										</span>
									</th>

									{columns.map(({ month, fullLabel }) => {
										const entry = monthEntry(
											ledger,
											a.id,
											month,
										);
										const [symbol, statusClass] =
											STATUSES[entry.status];
										const statusLabel =
											t.statuses[
												statusKeys[entry.status]
											];

										return (
											<td key={month} className="p-1">
												<button
													type="button"
													disabled={!entry.fee}
													onClick={() =>
														onMonth(a.id, month)
													}
													className={`mx-auto grid size-11 place-items-center rounded-lg border font-bold enabled:cursor-pointer ${statusClass} ${FOCUS}`}
													aria-label={interpolate(
														t.monthAriaLabel,
														{
															apartment: a.id,
															month: fullLabel,
															status: statusLabel,
															paid: money(
																entry.paid,
															),
															fee: money(
																entry.fee,
															),
														},
													)}
												>
													{symbol}
												</button>
											</td>
										);
									})}
								</tr>
							))}
						</tbody>
					</table>

					{rows.length === 0 && (
						<p className={`p-6 text-center text-sm ${MUTED}`}>
							{t.noResults}
						</p>
					)}
				</div>

				<div className="mt-4 flex flex-wrap gap-3">
					{(["Paid", "Partial", "Unpaid", "Upcoming"] as const).map(
						(status) => {
							const [symbol, statusClass] = STATUSES[status];

							return (
								<span
									key={status}
									className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm ${statusClass}`}
								>
									<span aria-hidden="true">{symbol}</span>
									{t.statuses[statusKeys[status]]}
								</span>
							);
						},
					)}
				</div>
			</section>
		</div>
	);
}
