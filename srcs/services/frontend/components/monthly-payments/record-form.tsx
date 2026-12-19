import { useEffect, useRef, useState } from "react";
import { messages } from "@/lib/langs/messages";
import type { Locale } from "../buildings/building-settings/shared";
import {
	APARTMENTS,
	CUTOFF,
	DATE,
	LAST,
	RESIDENT,
	allocate,
	isoMonth,
	monthIndex,
	sum,
	type Ledger,
	type Overlay,
	type Payment,
} from "./payments-data";
import {
	Actions,
	BUTTON,
	FIELD,
	FOCUS,
	Field,
	MUTED,
	PRIMARY,
	Summary,
	TITLE,
} from "./payments-ui";

type RecordFormProps = {
	locale: Locale;
	ledger: Ledger;
	initial: Extract<Overlay, { type: "record" }>;
	save: (payment: Omit<Payment, "id">) => void;
	close: () => void;
};

const dateLocales = {
	en: "en-GB",
	fr: "fr-FR",
	ar: "ar-MA",
} as const;

export default function RecordForm({
	locale,
	ledger,
	initial,
	save,
	close,
}: RecordFormProps) {
	const [apartment, setApartment] = useState(initial.apartment ?? RESIDENT);
	const [value, setValue] = useState("");
	const [date, setDate] = useState(DATE);
	const [choose, setChoose] = useState(initial.month !== undefined);
	const [start, setStart] = useState(isoMonth(initial.month ?? CUTOFF));
	const [review, setReview] = useState(false);
	const heading = useRef<HTMLHeadingElement>(null);

	useEffect(() => {
		if (review) heading.current?.focus();
	}, [review]);

	const t = messages[locale].recordForm;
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

	function formatMonth(month: number) {
		return monthFormatter.format(
			new Date(`${isoMonth(month)}-01T00:00:00Z`),
		);
	}

	function formatDate(value: string) {
		return dateFormatter.format(new Date(`${value}T00:00:00Z`));
	}

	function formatMoney(cents: number) {
		return moneyFormatter.format(cents / 100);
	}

	const amount = Math.round(Number(value) * 100);
	const from = choose ? monthIndex(start) : ledger.start;
	const allocations =
		from >= ledger.start && amount <= 100000000
			? allocate(ledger, apartment, amount, from)
			: [];
	const total = sum(allocations.map((a) => a.amount));
	const valid =
		amount > 0 &&
		amount === total &&
		!!date &&
		date >= "1900-01-01" &&
		date <= DATE;

	return (
		<form
			lang={locale}
			dir={locale === "ar" ? "rtl" : "ltr"}
			onSubmit={(e) => {
				e.preventDefault();
				if (!valid) return;

				if (review) {
					save({ apartment, amount, date, allocations });
				} else {
					setReview(true);
				}
			}}
		>
			{review ? (
				<Summary
					items={[
						[t.apartment, apartment],
						[t.amount, formatMoney(amount)],
						[t.paymentDate, formatDate(date)],
						[t.startingPoint, choose ? formatMonth(from) : t.oldestUnpaid],
					]}
				/>
			) : (
				<div className="grid gap-4 sm:grid-cols-2">
					<Field label={t.apartment}>
						<select
							className={FIELD}
							value={apartment}
							onChange={(e) => setApartment(e.currentTarget.value)}
						>
							{APARTMENTS.map((a) => (
								<option key={a.id} value={a.id}>
									{a.id}
								</option>
							))}
						</select>
					</Field>

					<Field label={t.amountReceived}>
						<input
							className={FIELD}
							type="number"
							min=".01"
							max="1000000"
							step=".01"
							inputMode="decimal"
							required
							value={value}
							onChange={(e) => setValue(e.currentTarget.value)}
						/>
					</Field>

					<Field label={t.paymentDate}>
						<input
							className={FIELD}
							type="date"
							required
							min="1900-01-01"
							max={DATE}
							value={date}
							onChange={(e) => setDate(e.currentTarget.value)}
						/>
					</Field>

					<Field label={t.startFrom}>
						<select
							className={FIELD}
							value={choose ? "choose" : "oldest"}
							onChange={(e) => setChoose(e.currentTarget.value === "choose")}
						>
							<option value="oldest">{t.oldestUnpaid}</option>
							<option value="choose">{t.chooseStart}</option>
						</select>
					</Field>

					{choose && (
						<Field label={t.startingMonth}>
							<input
								className={FIELD}
								type="month"
								required
								min={isoMonth(ledger.start)}
								max={isoMonth(LAST)}
								value={start}
								onChange={(e) => setStart(e.currentTarget.value)}
							/>
						</Field>
					)}
				</div>
			)}

			<div className="mt-5 rounded-xl border border-[#e0e7e0] p-4">
				<h3 tabIndex={-1} ref={heading} className={TITLE}>
					{t.summary}
				</h3>

				{allocations.length > 0 ? (
					<>
						<div
							className={`max-h-48 overflow-y-auto ${FOCUS}`}
							tabIndex={0}
							role="region"
							aria-label={t.coveredMonths}
						>
							<ul className="divide-y divide-[#e0e7e0] text-sm">
								{allocations.map((allocation) => (
									<li
										key={allocation.month}
										className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2"
									>
										<span>{formatMonth(allocation.month)}</span>
										<bdi>{formatMoney(allocation.amount)}</bdi>
									</li>
								))}
							</ul>
						</div>

						<p className="mt-2 text-sm font-bold">
							{t.totalAllocated.replace("{amount}", formatMoney(total))}
						</p>
					</>
				) : (
					<p className={`mt-2 text-sm ${MUTED}`}>{t.emptyAllocation}</p>
				)}

				{amount > total && (
					<p className="mt-2 text-sm text-[#873d2d]" role="status">
						{t.unallocated.replace("{amount}", formatMoney(amount - total))}
					</p>
				)}
			</div>

			<Actions>
				<button
					type="button"
					className={BUTTON}
					onClick={review ? () => setReview(false) : close}
				>
					{review ? t.back : t.cancel}
				</button>

				<button type="submit" className={PRIMARY} disabled={!valid}>
					{review ? t.confirm : t.review}
				</button>
			</Actions>
		</form>
	);
}
