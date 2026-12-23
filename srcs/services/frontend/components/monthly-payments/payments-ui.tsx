import { useEffect, useId, useRef, type ReactNode } from "react";
import { Check, CircleDashed, Circle, Clock, MinusCircle } from "lucide-react";
import { messages } from "@/lib/langs/messages";
import type { Locale } from "../buildings/building-settings/shared";
import {
	YEARS,
	isoMonth,
	monthEntry,
	months,
	type Allocation,
	type Ledger,
} from "./payments-data";

export const FOCUS =
	"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]";
export const FIELD = `min-h-11 min-w-0 rounded-xl border border-[#7b8c81] bg-white px-3 py-2 text-sm ${FOCUS}`;
export const BUTTON = `inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-[#7b8c81] bg-white px-4 py-2 text-sm font-bold text-[#183d35] hover:bg-[#f7f8f4] ${FOCUS}`;
export const PRIMARY = `min-h-11 cursor-pointer rounded-xl bg-[#183d35] px-4 py-2 text-sm font-bold text-white hover:bg-[#245f51] disabled:cursor-not-allowed disabled:bg-[#e5ebe5] disabled:text-[#506158] ${FOCUS}`;
export const PANEL =
	"min-w-0 rounded-2xl border border-[#e0e7e0] bg-white p-4 sm:p-6";
export const MUTED = "text-[#526159]";
export const TITLE = "font-extrabold text-[#183d35]";
export const LINK = `inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm font-bold text-[#183d35] underline decoration-[#8ca89a] underline-offset-4 ${FOCUS}`;

export const STATUSES = {
	Paid: [<Check key="item1" size={10} />, "border-[#c4d4c9] bg-[#e8efe7] text-[#183d35]"],
	Partial: [
		<CircleDashed key="item2" size={10} />,
		"border-[#e2d3a3] bg-[#fff7df] text-[#705012]",
	],
	Unpaid: [
		<Circle key="item3" size={10} />,
		"border-[#c9d0cc] bg-[#f1f3f1] text-[#46564d]",
	],
	Upcoming: [
		<Clock key="item4" size={10} />,
		"border-dashed border-[#b6c3bb] bg-white text-[#526159]",
	],
	"No contribution": [
		<MinusCircle key="item5" size={10} />,
		"border-[#e0e7e0] bg-[#f7f8f4] text-[#526159]",
	],
} as const;

const statusKeys = {
	Paid: "paid",
	Partial: "partial",
	Unpaid: "unpaid",
	Upcoming: "upcoming",
	"No contribution": "noContribution",
} as const;

const intlLocales = {
	en: "en-GB",
	fr: "fr-FR",
	ar: "ar-MA",
} as const;

type Localized = { locale?: Locale };
type PaymentStatus = keyof typeof STATUSES;

type Metric = {
	label: string;
	amount: number;
	hint: string;
	action?: () => void;
};

function createMoneyFormatter(locale: Locale) {
	const formatter = new Intl.NumberFormat(intlLocales[locale], {
		style: "currency",
		currency: "MAD",
	});

	return (cents: number) => formatter.format(cents / 100);
}

function createMonthFormatter(locale: Locale, short = false) {
	const formatter = new Intl.DateTimeFormat(intlLocales[locale], {
		month: short ? "short" : "long",
		year: "numeric",
		timeZone: "UTC",
	});

	return (month: number) =>
		formatter.format(new Date(`${isoMonth(month)}-01T00:00:00Z`));
}

export function Icon({
	name,
}: {
	name: "diagonal" | "arrow" | "info" | "close" | "plus";
}) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			className="size-4 shrink-0"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			{name === "info" ? (
				<>
					<circle cx="12" cy="12" r="9" />
					<path d="M12 11v5m0-8h.01" />
				</>
			) : (
				<path
					d={
						{
							diagonal: "M7 17 17 7M8 7h9v9",
							arrow: "M4 12h15m-6-6 6 6-6 6",
							close: "m6 6 12 12M18 6 6 18",
							plus: "M5 12h14m-7-7v14",
						}[name]
					}
				/>
			)}
		</svg>
	);
}

export function Badge({
	status,
	locale = "en",
}: Localized & { status: PaymentStatus }) {
	const [icon, color] = STATUSES[status];
	const label = messages[locale].managerOverview.statuses[statusKeys[status]];

	return (
		<span
			className={`inline-flex w-fit items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-bold ${color}`}
		>
			<span aria-hidden="true">{icon}</span>
			{label}
		</span>
	);
}

export function YearSelect({
	year,
	setYear,
	locale = "en",
}: Localized & {
	year: number;
	setYear: (year: number) => void;
}) {
	const t = messages[locale].paymentsUi;
	const formatter = new Intl.NumberFormat(intlLocales[locale], {
		useGrouping: false,
	});

	return (
		<select
			aria-label={t.paymentYear}
			className={`${FIELD} min-w-24 cursor-pointer`}
			value={year}
			onChange={(e) => setYear(Number(e.currentTarget.value))}
		>
			{YEARS.map((item) => (
				<option key={item} value={item}>
					{formatter.format(item)}
				</option>
			))}
		</select>
	);
}

export function MetricCards({
	items,
	locale = "en",
}: Localized & { items: Metric[] }) {
	const formatMoney = createMoneyFormatter(locale);

	return (
		<dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
			{items.map(({ label, amount, hint, action }) => {
				const formattedAmount = formatMoney(amount);

				return (
					<div
						key={label}
						className="relative flex min-w-0 flex-col rounded-2xl border border-[#e0e7e0] bg-white p-4"
					>
						<dt className={`text-sm font-semibold ${MUTED}`}>{label}</dt>
						<dd className={`mt-2 text-xl tracking-tight ${TITLE}`}>
							{action ? (
								<button
									type="button"
									aria-label={`${label}: ${formattedAmount}. ${hint}`}
									onClick={action}
									className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-sm underline decoration-[#8ca89a] underline-offset-4 ${FOCUS}`}
								>
									<bdi>{formattedAmount}</bdi>
									<Icon name="diagonal" />
								</button>
							) : (
								<span className="flex min-h-11 items-center">
									<bdi>{formattedAmount}</bdi>
								</span>
							)}
						</dd>
						<dd className={`text-sm ${MUTED}`}>{hint}</dd>
					</div>
				);
			})}
		</dl>
	);
}

export function MonthCards({
	ledger,
	apartment,
	year,
	onMonth,
	locale = "en",
}: Localized & {
	ledger: Ledger;
	apartment: string;
	year: number;
	onMonth: (month: number) => void;
}) {
	const t = messages[locale].paymentsUi;
	const formatMonth = createMonthFormatter(locale, true);
	const formatMoney = createMoneyFormatter(locale);

	return (
		<ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
			{months(year).map((month) => {
				const entry = monthEntry(ledger, apartment, month);
				const remaining = !entry.fee
					? t.notBilled
					: !entry.remaining
						? t.fullyCovered
						: t.remaining.replace("{amount}", formatMoney(entry.remaining));

				return (
					<li key={month} className="min-w-0">
						<button
							type="button"
							disabled={!entry.fee}
							onClick={() => onMonth(month)}
							className={`block h-full min-h-11 w-full rounded-xl border border-[#e0e7e0] bg-white p-4 text-start text-sm enabled:cursor-pointer enabled:hover:border-[#8ca89a] enabled:hover:bg-[#f7faf7] ${FOCUS}`}
						>
							<span className="flex items-center justify-between gap-2 font-extrabold">
								{formatMonth(month)}
								{!!entry.fee && (
									<span className={MUTED}>
										<Icon name="diagonal" />
									</span>
								)}
							</span>
							<span className="mt-3 block">
								<Badge status={entry.status} locale={locale} />
							</span>
							<span className={`mt-4 block ${MUTED}`}>
								<strong className={TITLE}>
									<bdi>{formatMoney(entry.paid)}</bdi>
								</strong>
								{" / "}
								<bdi>{formatMoney(entry.fee)}</bdi>
							</span>
							<span className={`mt-1 block ${MUTED}`}>{remaining}</span>
						</button>
					</li>
				);
			})}
		</ul>
	);
}

export function Dialog({
	title,
	close,
	wide,
	children,
	locale = "en",
}: Localized & {
	title: string;
	close: () => void;
	wide?: boolean;
	children: ReactNode;
}) {
	const ref = useRef<HTMLDialogElement>(null);
	const closeButton = useRef<HTMLButtonElement>(null);
	const id = useId();
	const t = messages[locale].paymentsUi;

	useEffect(() => {
		const dialog = ref.current;
		const previous = document.activeElement;
		const overflow = document.body.style.overflow;

		dialog?.showModal();
		document.body.style.overflow = "hidden";

		return () => {
			dialog?.close();
			document.body.style.overflow = overflow;
			if (previous instanceof HTMLElement && previous.isConnected) {
				previous.focus();
			}
		};
	}, []);

	useEffect(() => {
		closeButton.current?.focus();
		if (ref.current) ref.current.scrollTop = 0;
	}, [title]);

	return (
		<dialog
			ref={ref}
			lang={locale}
			dir={locale === "ar" ? "rtl" : "ltr"}
			aria-labelledby={id}
			onCancel={(e) => {
				e.preventDefault();
				close();
			}}
			className={`fixed inset-0 m-auto max-h-[90dvh] w-11/12 overflow-auto rounded-2xl border border-[#e0e7e0] bg-white p-5 text-[#1f2925] shadow-xl backdrop:bg-[#1f2925]/45 sm:p-6 ${wide ? "max-w-5xl" : "max-w-xl"}`}
		>
			<div className="mb-5 flex items-center justify-between gap-3">
				<h2 id={id} className={`text-lg ${TITLE}`}>
					{title}
				</h2>
				<button
					ref={closeButton}
					type="button"
					aria-label={t.closeDialog}
					className={`${BUTTON} size-11 shrink-0 px-0`}
					onClick={close}
				>
					<Icon name="close" />
				</button>
			</div>
			{children}
		</dialog>
	);
}

export function Field({
	label,
	children,
}: {
	label: string;
	children: ReactNode;
}) {
	return (
		<label className="flex min-w-0 flex-col gap-2 text-sm font-bold">
			{label}
			{children}
		</label>
	);
}

export function Summary({ items }: { items: [string, string][] }) {
	return (
		<dl className="grid grid-cols-2 gap-4 rounded-xl bg-[#f7f8f4] p-4 text-sm">
			{items.map(([label, value]) => (
				<div key={label} className="min-w-0">
					<dt className={MUTED}>{label}</dt>
					<dd className="mt-1 wrap-break-word font-bold">
						<bdi>{value}</bdi>
					</dd>
				</div>
			))}
		</dl>
	);
}

export function Allocations({
	items,
	locale = "en",
}: Localized & { items: Allocation[] }) {
	const formatMonth = createMonthFormatter(locale);
	const formatMoney = createMoneyFormatter(locale);

	return (
		<ul className="divide-y divide-[#e0e7e0]">
			{items.map((item) => (
				<li
					key={item.month}
					className="flex flex-wrap justify-between gap-2 py-3 text-sm"
				>
					<span>{formatMonth(item.month)}</span>
					<strong>
						<bdi>{formatMoney(item.amount)}</bdi>
					</strong>
				</li>
			))}
		</ul>
	);
}

export function Actions({ children }: { children: ReactNode }) {
	return (
		<div className="mt-5 flex flex-wrap justify-end gap-3 border-t border-[#e0e7e0] pt-4">
			{children}
		</div>
	);
}
