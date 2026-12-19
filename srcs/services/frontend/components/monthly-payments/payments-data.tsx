import { messages } from "@/lib/langs/messages";
import type { Locale } from "../buildings/building-settings/shared";

export const DATE = "2026-12-17";
export const FIRST = 2025 * 12;
export const LAST = 2036 * 12 + 11;
export const CUTOFF =
	Number(DATE.slice(0, 4)) * 12 + Number(DATE.slice(5, 7)) - 1;
export const YEARS = Array.from({ length: 12 }, (_, i) => 2025 + i);

const intlLocales = {
	en: "en-US",
	fr: "fr-FR",
	ar: "ar-MA",
} as const;

export function floorName(floorNumber: number, locale: Locale = "en") {
	const t = messages[locale].paymentsData;

	if (floorNumber === 0) return t.groundFloor;

	const number = new Intl.NumberFormat(intlLocales[locale], {
		useGrouping: false,
	}).format(floorNumber);

	return t.floor.replace("{number}", number);
}

export const APARTMENTS = Array.from({ length: 8 }, (_, i) => {
	const floorNumber = Math.floor(i / 2);

	return {
		id: `A-0${i + 1}`,
		floorNumber,
		floor: floorName(floorNumber),
	};
});

export const RESIDENT = APARTMENTS[0].id;

export type Tab = "overview" | "transactions" | "settings";
export type Role = "manager" | "resident";
export type Allocation = { month: number; amount: number };
export type Payment = {
	id: string;
	apartment: string;
	date: string;
	amount: number;
	allocations: Allocation[];
	reversal?: { reason: string; date: string };
	original?: Allocation[];
};
export type Ledger = {
	start: number;
	rates: { from: number; amount: number; updatedAt?: string }[];
	payments: Payment[];
};
export type Overlay =
	| { type: "month"; apartment: string; month: number }
	| { type: "history"; apartment: string }
	| { type: "payment" | "reverse"; id: string }
	| { type: "record"; apartment?: string; month?: number };

const currencyFormatters = {
	en: new Intl.NumberFormat(intlLocales.en, {
		style: "currency",
		currency: "MAD",
	}),
	fr: new Intl.NumberFormat(intlLocales.fr, {
		style: "currency",
		currency: "MAD",
	}),
	ar: new Intl.NumberFormat(intlLocales.ar, {
		style: "currency",
		currency: "MAD",
	}),
};

export const money = (amount: number, locale: Locale = "en") =>
	currencyFormatters[locale].format(amount / 100);

export const monthIndex = (value: string) =>
	value
		? Number(value.slice(0, 4)) * 12 + Number(value.slice(5, 7)) - 1
		: NaN;

export const isoMonth = (month: number) =>
	`${Math.floor(month / 12)}-${String((month % 12) + 1).padStart(2, "0")}`;

export const monthName = (
	month: number,
	short = false,
	locale: Locale = "en",
) =>
	new Date(`${isoMonth(month)}-01T00:00:00Z`).toLocaleDateString(
		intlLocales[locale],
		{
			month: short ? "short" : "long",
			year: "numeric",
			timeZone: "UTC",
		},
	);

export const months = (year: number) =>
	Array.from({ length: 12 }, (_, i) => year * 12 + i);

export const sum = (items: number[]) =>
	items.reduce((total, amount) => total + amount, 0);

export const feeAt = (ledger: Ledger, month: number) =>
	month < ledger.start || month > LAST
		? 0
		: ([...ledger.rates].reverse().find((rate) => rate.from <= month)
				?.amount ?? 0);

export const active = (ledger: Ledger, apartment: string) =>
	ledger.payments.filter((p) => p.apartment === apartment && !p.reversal);

export function monthEntry(ledger: Ledger, apartment: string, month: number) {
	const fee = feeAt(ledger, month);
	const paid = sum(
		active(ledger, apartment)
			.flatMap((p) => p.allocations)
			.filter((a) => a.month === month)
			.map((a) => a.amount),
	);
	const remaining = Math.max(0, fee - paid);
	const status = !fee
		? "No contribution"
		: !remaining
			? "Paid"
			: paid
				? "Partial"
				: month > CUTOFF
					? "Upcoming"
					: "Unpaid";

	return { fee, paid, remaining, status } as const;
}

export function totals(ledger: Ledger, apartment: string, year: number) {
	const entries = months(year).map((month) => ({
		month,
		...monthEntry(ledger, apartment, month),
	}));
	const elapsed = entries.filter(({ month }) => month <= CUTOFF);

	return {
		expected: sum(entries.map((e) => e.fee)),
		allocated: sum(entries.map((e) => e.paid)),
		due: sum(elapsed.map((e) => e.fee)),
		paid: sum(elapsed.map((e) => e.paid)),
		outstanding: sum(elapsed.map((e) => e.remaining)),
	};
}

export const outstanding = (ledger: Ledger, apartment: string) =>
	sum(
		YEARS.filter((year) => year <= Math.floor(CUTOFF / 12)).map(
			(year) => totals(ledger, apartment, year).outstanding,
		),
	);

export const advance = (ledger: Ledger, apartment: string) =>
	sum(
		active(ledger, apartment)
			.flatMap((p) => p.allocations)
			.filter((a) => a.month > CUTOFF)
			.map((a) => a.amount),
	);

export function allocate(
	ledger: Ledger,
	apartment: string,
	amount: number,
	start: number,
) {
	const result: Allocation[] = [];

	for (
		let month = Math.max(start, ledger.start);
		month <= LAST && amount > 0;
		month++
	) {
		const covered = Math.min(
			amount,
			monthEntry(ledger, apartment, month).remaining,
		);

		if (covered) {
			result.push({ month, amount: covered });
			amount -= covered;
		}
	}

	return result;
}

export const receiptId = (i: number) => `PAY-${String(i + 1).padStart(4, "0")}`;

export function sample(): Ledger {
	const ledger: Ledger = {
		start: FIRST,
		rates: [{ from: FIRST, amount: 5000 }],
		payments: [],
	};

	const records = [
		["A-01", 60000, "2025-02-05"],
		["A-01", 47500, "2026-10-08"],
		["A-02", 125000, "2025-01-07"],
		["A-04", 120000, "2026-02-04"],
		["A-05", 30000, "2025-06-10"],
		["A-07", 117500, "2026-12-02"],
		["A-08", 180000, "2025-03-12"],
		["A-03", 30000, "2026-06-06"],
	] as const;

	records.forEach(([apartment, amount, date], i) =>
		ledger.payments.push({
			apartment,
			amount,
			date,
			id: receiptId(i),
			allocations: allocate(
				ledger,
				apartment,
				amount,
				apartment === "A-03" ? FIRST + 12 : FIRST,
			),
		}),
	);

	return ledger;
}

export function updateRate(
	ledger: Ledger,
	start: number,
	amount: number,
): Ledger | null {
	if (!ledger.rates.length) {
		return { ...ledger, start, rates: [{ from: start, amount }] };
	}

	const updatedAt = new Date().toISOString();
	const next: Ledger = {
		start,
		rates: [
			...ledger.rates.filter((r) => r.from <= CUTOFF),
			{ from: CUTOFF + 1, amount, updatedAt },
		],
		payments: [],
	};

	const excess: { payment: Payment; amount: number; from: number }[] = [];

	for (const payment of ledger.payments) {
		if (payment.reversal) {
			next.payments.push(payment);
			continue;
		}

		const kept: Allocation[] = [];
		let remainder = 0;
		let from = CUTOFF + 1;

		for (const entry of payment.allocations) {
			const allowed =
				entry.month <= CUTOFF
					? entry.amount
					: Math.min(
							entry.amount,
							monthEntry(next, payment.apartment, entry.month).remaining,
						);

			if (allowed) kept.push({ month: entry.month, amount: allowed });

			if (allowed < entry.amount) {
				remainder += entry.amount - allowed;
				from = Math.max(from, entry.month);
			}
		}

		const revised = {
			...payment,
			allocations: kept,
			original: remainder
				? (payment.original ?? payment.allocations)
				: payment.original,
		};

		next.payments.push(revised);

		if (remainder) {
			excess.push({ payment: revised, amount: remainder, from });
		}
	}

	for (const item of excess) {
		const extra = allocate(
			next,
			item.payment.apartment,
			item.amount,
			item.from,
		);

		if (sum(extra.map((a) => a.amount)) !== item.amount) return null;

		const merged = new Map(
			item.payment.allocations.map((a) => [a.month, a.amount]),
		);

		extra.forEach((a) =>
			merged.set(a.month, (merged.get(a.month) ?? 0) + a.amount),
		);

		item.payment.allocations = Array.from(merged, ([month, amount]) => ({
			month,
			amount,
		})).sort((a, b) => a.month - b.month);
	}

	return next;
}
