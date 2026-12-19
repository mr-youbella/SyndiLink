import { useState } from "react";
import { messages } from "@/lib/langs/messages";
import type { Locale } from "../buildings/building-settings/shared";
import { APARTMENTS, type Ledger } from "./payments-data";
import { BUTTON, FIELD, Icon, LINK, MUTED, PANEL, TITLE } from "./payments-ui";

type TransactionsProps = {
	locale: Locale;
	ledger: Ledger;
	manager: boolean;
	onDetails: (id: string) => void;
	onReverse: (id: string) => void;
};

const dateLocales = {
	en: "en-GB",
	fr: "fr-FR",
	ar: "ar-MA",
} as const;

const statuses = ["all", "active", "reversed"] as const;
type StatusFilter = (typeof statuses)[number];

type PluralCategory = ReturnType<Intl.PluralRules["select"]>;
type CoveredMonthsMessages = Partial<Record<PluralCategory, string>> & {
	other: string;
};

export default function Transactions({
	locale,
	ledger,
	manager,
	onDetails,
	onReverse,
}: TransactionsProps) {
	const [apartment, setApartment] = useState("");
	const [status, setStatus] = useState<StatusFilter>("all");

	const t = messages[locale].transactions;
	const intlLocale = dateLocales[locale];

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

	const numberFormatter = new Intl.NumberFormat(intlLocale);
	const pluralRules = new Intl.PluralRules(intlLocale);
	const coveredMonths: CoveredMonthsMessages = t.coveredMonths;

	function formatDate(value: string) {
		if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

		const date = new Date(`${value}T00:00:00Z`);
		return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date);
	}

	function formatCoveredMonths(count: number) {
		const category = count === 0 ? "zero" : pluralRules.select(count);
		const template = coveredMonths[category] ?? coveredMonths.other;

		return template.replace("{count}", numberFormatter.format(count));
	}

	const records = ledger.payments
		.filter(
			(p) =>
				(!apartment || p.apartment === apartment) &&
				(status === "all" ||
					(status === "reversed" ? Boolean(p.reversal) : !p.reversal)),
		)
		.sort(
			(a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id),
		);

	return (
		<section className={PANEL} lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
			<div className="mb-5 flex flex-wrap items-start justify-between gap-4">
				<div>
					<h3 className={TITLE}>{t.title}</h3>
					<p className={`mt-2 text-sm ${MUTED}`}>{t.description}</p>
				</div>

				<div className="flex min-w-0 flex-wrap gap-2">
					{manager && (
						<select
							aria-label={t.apartmentFilter}
							className={`${FIELD} max-w-full`}
							value={apartment}
							onChange={(e) => setApartment(e.currentTarget.value)}
						>
							<option value="">{t.allApartments}</option>
							{APARTMENTS.map((a) => (
								<option key={a.id} value={a.id}>
									{a.id}
								</option>
							))}
						</select>
					)}

					<select
						aria-label={t.statusFilter}
						className={`${FIELD} max-w-full`}
						value={status}
						onChange={(e) => {
							const next = e.currentTarget.value;
							if (next === "all" || next === "active" || next === "reversed") {
								setStatus(next);
							}
						}}
					>
						{statuses.map((item) => (
							<option key={item} value={item}>
								{t.filters[item]}
							</option>
						))}
					</select>
				</div>
			</div>

			<ul className="divide-y divide-[#e0e7e0]">
				{records.map((p) => (
					<li
						key={p.id}
						className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm"
					>
						<div>
							<button
								className={LINK}
								type="button"
								onClick={() => onDetails(p.id)}
							>
								<bdi>{p.id}</bdi>
								<span aria-hidden="true">
									<Icon name="diagonal" />
								</span>
							</button>

							<p className={MUTED}>
								<bdi>{p.apartment}</bdi>
								{" · "}
								<bdi>{formatDate(p.date)}</bdi>
							</p>

							<p className={`mt-1 ${MUTED}`}>
								{formatCoveredMonths(p.allocations.length)}
							</p>
						</div>

						<div className="flex flex-wrap items-center gap-3">
							<div>
								<p className={`${TITLE} ${p.reversal ? "line-through" : ""}`}>
									<bdi>{moneyFormatter.format(p.amount / 100)}</bdi>
								</p>
								<p className={p.reversal ? "text-[#873d2d]" : MUTED}>
									{p.reversal ? t.statuses.reversed : t.statuses.recorded}
								</p>
							</div>

							<button
								className={BUTTON}
								type="button"
								onClick={() => onDetails(p.id)}
							>
								{t.details}
							</button>

							{manager && !p.reversal && (
								<button
									className={BUTTON}
									type="button"
									onClick={() => onReverse(p.id)}
								>
									{t.reverse}
								</button>
							)}
						</div>
					</li>
				))}
			</ul>

			{records.length === 0 && (
				<p className={`py-8 text-center text-sm ${MUTED}`}>
					{t.noResults}
				</p>
			)}
		</section>
	);
}
