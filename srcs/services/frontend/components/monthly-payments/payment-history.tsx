import { messages } from "@/lib/langs/messages";
import type { Locale } from "../buildings/building-settings/shared";
import {
	CUTOFF,
	YEARS,
	feeAt,
	money,
	outstanding,
	totals,
	type Ledger,
} from "./payments-data";
import { FOCUS, LINK, MUTED, Summary, TITLE } from "./payments-ui";

type HistoryProps = {
	locale: Locale;
	ledger: Ledger;
	apartment: string;
	year: number;
	setYear: (year: number) => void;
	onClose: () => void;
};

const intlLocales = {
	en: "en-GB",
	fr: "fr-FR",
	ar: "ar-MA",
} as const;

const amountColumns = ["expected", "allocated", "outstanding"] as const;
const columns = ["year", ...amountColumns] as const;

export default function History({
	locale,
	ledger,
	apartment,
	year,
	setYear,
	onClose,
}: HistoryProps) {
	const t = messages[locale].paymentHistory;
	const yearFormatter = new Intl.NumberFormat(intlLocales[locale], {
		useGrouping: false,
	});

	const firstYear = Math.floor(ledger.start / 12);
	const cutoffYear = Math.floor(CUTOFF / 12);

	const visibleRows = YEARS
		.filter((item) => item === year || item >= firstYear)
		.map((item) => ({
			year: item,
			amounts: totals(ledger, apartment, item),
		}))
		.filter(
			(row) =>
				row.year === year ||
				row.year <= cutoffYear ||
				row.amounts.allocated > 0,
		);

	return (
		<div className="space-y-5" lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
			<div>
				<h3 className={TITLE}>{t.title}</h3>
				<p className={`mt-2 text-sm ${MUTED}`}>{t.description}</p>
			</div>

			<div
				className={`overflow-x-auto rounded-xl border border-[#e0e7e0] ${FOCUS}`}
				role="region"
				aria-label={t.tableLabel}
				tabIndex={0}
			>
				<table className="w-full text-sm">
					<thead className="bg-[#f7f8f4]">
						<tr>
							{columns.map((column) => (
								<th scope="col" key={column} className="p-3 text-start">
									{t.columns[column]}
								</th>
							))}
						</tr>
					</thead>

					<tbody className="divide-y divide-[#e0e7e0]">
						{visibleRows.map((row) => (
							<tr
								key={row.year}
								className={row.year === year ? "bg-[#e8efe7]" : ""}
							>
								<th scope="row" className="px-3 text-start">
									<button
										type="button"
										className={LINK}
										aria-pressed={row.year === year}
										onClick={() => {
											setYear(row.year);
											onClose();
										}}
									>
										{yearFormatter.format(row.year)}
									</button>
								</th>

								{amountColumns.map((column) => (
									<td key={column} className="whitespace-nowrap px-3">
										<bdi>{money(row.amounts[column], locale)}</bdi>
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>

			<Summary
				items={[
					[t.monthlyContribution, money(feeAt(ledger, CUTOFF), locale)],
					[t.allYearsOutstanding, money(outstanding(ledger, apartment), locale)],
				]}
			/>
		</div>
	);
}

