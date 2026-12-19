"use client";

import { useState } from "react";
import { messages } from "@/lib/langs/messages";
import type { Locale } from "../buildings/building-settings/shared";
import {
	CUTOFF,
	DATE,
	RESIDENT,
	active,
	money,
	monthEntry,
	receiptId,
	sample,
	type Overlay,
	type Role,
	type Tab,
} from "./payments-data";
import {
	Actions,
	Allocations,
	BUTTON,
	Dialog,
	FIELD,
	FOCUS,
	Field,
	Icon,
	LINK,
	MUTED,
	PANEL,
	PRIMARY,
	STATUSES,
	Summary,
	TITLE,
} from "./payments-ui";
import ManagerOverview from "./manager-overview";
import ResidentOverview from "./resident-overview";
import Transactions from "./transactions";
import Settings from "./settings";
import RecordForm from "./record-form";
import History from "./payment-history";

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

type Notice =
	| { key: "settingsUpdated" | "configured" }
	| { key: "recorded" | "reversed"; id: string };

function interpolate(template: string, values: Record<string, string>) {
	return template.replace(/\{(\w+)\}/g, (placeholder, key: string) =>
		Object.prototype.hasOwnProperty.call(values, key)
			? values[key]
			: placeholder,
	);
}

export default function App({ locale }: { locale: Locale }) {
	const [role, setRole] = useState<Role>("manager");
	const [ledger, setLedger] = useState(sample);
	const [tab, setTab] = useState<Tab>("overview");
	const [year, setYear] = useState(Math.floor(CUTOFF / 12));
	const [overlay, setOverlay] = useState<Overlay | null>(null);
	const [notice, setNotice] = useState<Notice | null>(null);
	const [resetKey, setResetKey] = useState(0);

	const dictionary = messages[locale];
	const t = dictionary.monthlyPayments;
	const rtl = locale === "ar";

	const dateFormatter = new Intl.DateTimeFormat(dateLocales[locale], {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	});
	const monthFormatter = new Intl.DateTimeFormat(dateLocales[locale], {
		month: "long",
		year: "numeric",
	});

	function formatDate(value: string) {
		if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

		const date = new Date(`${value}T00:00:00Z`);
		return Number.isNaN(date.getTime())
			? value
			: dateFormatter.format(date);
	}

	function formatMonth(month: number) {
		return monthFormatter.format(
			new Date(Math.floor(month / 12), month % 12, 1),
		);
	}

	const manager = role === "manager";
	const configured = ledger.rates.length > 0;
	const scope = manager
		? ledger
		: {
				...ledger,
				payments: ledger.payments.filter(
					(p) => p.apartment === RESIDENT,
				),
			};

	const tabs: Tab[] = manager
		? ["overview", "transactions", "settings"]
		: ["overview", "transactions"];

	const close = () => setOverlay(null);
	const openHistory = (apartment: string) =>
		setOverlay({ type: "history", apartment });
	const openMonth = (apartment: string, month: number) =>
		setOverlay({ type: "month", apartment, month });

	const payment =
		overlay && "id" in overlay
			? scope.payments.find((p) => p.id === overlay.id)
			: undefined;
	const entry =
		overlay?.type === "month"
			? monthEntry(scope, overlay.apartment, overlay.month)
			: undefined;

	const noticeText = notice
		? "id" in notice
			? interpolate(t.notices[notice.key], { id: notice.id })
			: t.notices[notice.key]
		: "";

	const title =
		overlay?.type === "history"
			? interpolate(t.dialog.historyTitle, {
					apartment: overlay.apartment,
				})
			: overlay?.type === "month"
				? interpolate(t.dialog.monthTitle, {
						apartment: overlay.apartment,
						month: formatMonth(overlay.month),
					})
				: overlay?.type === "record"
					? t.recordPayment
					: overlay?.type === "reverse"
						? t.reversal.title
						: interpolate(t.dialog.paymentTitle, {
								id: payment?.id ?? "",
							});

	function reset(withSample: boolean) {
		setLedger(
			withSample ? sample() : { start: CUTOFF, rates: [], payments: [] },
		);
		setYear(Math.floor(CUTOFF / 12));
		setTab("overview");
		setNotice(null);
		setResetKey((key) => key + 1);
		close();
	}

	return (
		<main
			lang={locale}
			dir={rtl ? "rtl" : "ltr"}
			className="min-h-screen bg-[#f7f8f4] font-[Manrope,Arial,sans-serif] text-[#1f2925]"
		>
			<div className="mx-auto max-w-7xl min-w-0">
				<header className="mb-5 flex flex-wrap items-end justify-between gap-4">
					<div>
						<h1 className={`text-3xl tracking-tight ${TITLE}`}>
							{t.title}
						</h1>
						<p className={`mt-2 text-sm ${MUTED}`}>
							{t.description}
						</p>
					</div>

					<div className="flex flex-wrap items-end gap-3">
						<Field label={t.previewAs}>
							<select
								className={`${FIELD} min-w-6 cursor-pointer`}
								value={role}
								onChange={(e) => {
									const next =
										e.currentTarget.value === "resident"
											? "resident"
											: "manager";
									setRole(next);
									if (next === "resident") setTab("overview");
									setNotice(null);
									close();
								}}
							>
								<option value="manager">
									{t.roles.manager}
								</option>
								<option value="resident">
									{t.roles.resident}
								</option>
							</select>
						</Field>

						{manager && configured && (
							<button
								className={`${PRIMARY} flex items-center gap-2`}
								type="button"
								onClick={() => setOverlay({ type: "record" })}
							>
								<Icon name="plus" />
								{t.recordPayment}
							</button>
						)}
					</div>
				</header>

				<div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-[#e0e7e0] pb-1">
					<div
						role="tablist"
						aria-label={t.sectionsLabel}
						className="flex flex-wrap gap-1"
						onKeyDown={(e) => {
							const index = tabs.indexOf(tab);
							const forward = rtl ? "ArrowLeft" : "ArrowRight";
							const backward = rtl ? "ArrowRight" : "ArrowLeft";

							const next =
								e.key === "Home"
									? tabs[0]
									: e.key === "End"
										? tabs[tabs.length - 1]
										: e.key === forward
											? tabs[(index + 1) % tabs.length]
											: e.key === backward
												? tabs[
														(index +
															tabs.length -
															1) %
															tabs.length
													]
												: undefined;

							if (next) {
								e.preventDefault();
								setTab(next);
								document.getElementById(`tab-${next}`)?.focus();
							}
						}}
					>
						{tabs.map((item) => (
							<button
								key={item}
								id={`tab-${item}`}
								role="tab"
								type="button"
								aria-controls={`panel-${item}`}
								aria-selected={item === tab}
								tabIndex={item === tab ? 0 : -1}
								onClick={() => setTab(item)}
								className={`min-h-12 cursor-pointer border-b-[3px] px-4 text-sm font-bold ${FOCUS} ${
									tab === item
										? "border-[#245f51] text-[#183d35]"
										: `border-transparent ${MUTED}`
								}`}
							>
								{t.tabs[item]}
							</button>
						))}
					</div>

					{!manager && (
						<label className="flex items-center gap-2 text-sm font-extrabold">
							{t.apartment}
							<select className={FIELD} defaultValue={RESIDENT}>
								<option value={RESIDENT}>{RESIDENT}</option>
							</select>
						</label>
					)}
				</div>

				<p
					role="status"
					className={
						noticeText
							? "mb-5 rounded-xl border border-[#c4d4c9] bg-[#e8efe7] p-3 text-sm text-[#183d35]"
							: "sr-only"
					}
				>
					{noticeText}
				</p>

				{tabs.map((item) => (
					<div
						key={item}
						role="tabpanel"
						hidden={tab !== item}
						aria-labelledby={`tab-${item}`}
						id={`panel-${item}`}
						tabIndex={tab === item ? 0 : -1}
						className={`rounded-xl ${FOCUS}`}
					>
						{item === "overview" &&
							tab === item &&
							(configured ? (
								manager ? (
									<ManagerOverview
										key={resetKey}
										locale={locale}
										ledger={ledger}
										year={year}
										setYear={setYear}
										onHistory={openHistory}
										onMonth={openMonth}
									/>
								) : (
									<ResidentOverview
										locale={locale}
										ledger={scope}
										year={year}
										setYear={setYear}
										onHistory={() => openHistory(RESIDENT)}
										onMonth={(month) =>
											openMonth(RESIDENT, month)
										}
									/>
								)
							) : (
								<section className={PANEL}>
									<h3 className={TITLE}>
										{t.notConfigured.title}
									</h3>
									<p className={`mt-2 text-sm ${MUTED}`}>
										{manager
											? t.notConfigured.manager
											: t.notConfigured.resident}
									</p>
									{manager && (
										<button
											className={`${PRIMARY} mt-4`}
											type="button"
											onClick={() => {
												setTab("settings");
												document
													.getElementById(
														"tab-settings",
													)
													?.focus();
											}}
										>
											{t.notConfigured.action}
										</button>
									)}
								</section>
							))}

						{item === "transactions" && tab === item && (
							<Transactions
								locale={locale}
								key={role}
								ledger={scope}
								manager={manager}
								onDetails={(id) =>
									setOverlay({ type: "payment", id })
								}
								onReverse={(id) =>
									setOverlay({ type: "reverse", id })
								}
							/>
						)}

						{item === "settings" && tab === item && manager && (
							<Settings
								locale={locale}
								ledger={ledger}
								save={(next) => {
									setLedger(next);
									setNotice({
										key: configured
											? "settingsUpdated"
											: "configured",
									});
								}}
							/>
						)}
					</div>
				))}

				<p
					className={`mt-6 flex items-start gap-2 text-sm leading-6 ${MUTED}`}
				>
					<span className="mt-1" aria-hidden="true">
						<Icon name="info" />
					</span>
					<span>
						{interpolate(t.preview.note, {
							date: formatDate(DATE),
						})}
					</span>
				</p>

				<div
					className={`mt-3 flex flex-wrap items-center gap-3 text-sm ${MUTED}`}
				>
					<span>{t.preview.reset}</span>
					<button
						type="button"
						className={BUTTON}
						onClick={() => reset(false)}
					>
						{t.preview.setup}
					</button>
					<button
						type="button"
						className={BUTTON}
						onClick={() => reset(true)}
					>
						{t.preview.sample}
					</button>
				</div>
			</div>

			{overlay && (
				<Dialog
					title={title}
					close={close}
					wide={overlay.type === "history"}
				>
					<div lang={locale} dir={rtl ? "rtl" : "ltr"}>
						{overlay.type === "record" && manager && (
							<RecordForm
								locale={locale}
								key={`${overlay.apartment}-${overlay.month}`}
								ledger={ledger}
								initial={overlay}
								close={close}
								save={(data) => {
									const id = receiptId(
										ledger.payments.length,
									);
									setLedger({
										...ledger,
										payments: [
											...ledger.payments,
											{ ...data, id },
										],
									});
									setNotice({ key: "recorded", id });
									close();
								}}
							/>
						)}

						{overlay.type === "history" && (
							<History
								locale={locale}
								ledger={scope}
								apartment={overlay.apartment}
								year={year}
								setYear={setYear}
								onClose={close}
							/>
						)}

						{overlay.type === "month" && entry && (
							<>
								<div className="mb-4">
									<span
										className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm ${STATUSES[entry.status][1]}`}
									>
										<span aria-hidden="true">
											{STATUSES[entry.status][0]}
										</span>
										{
											dictionary.managerOverview.statuses[
												statusKeys[entry.status]
											]
										}
									</span>
								</div>

								<Summary
									items={[
										[
											t.details.monthlyContribution,
											money(entry.fee),
										],
										[t.details.paid, money(entry.paid)],
										[
											t.details.remaining,
											money(entry.remaining),
										],
									]}
								/>
								<h3 className={`mt-5 ${TITLE}`}>
									{t.details.monthTransactions}
								</h3>
								<ul className="divide-y divide-[#e0e7e0]">
									{active(scope, overlay.apartment).map(
										(p) => {
											const covered = p.allocations.find(
												(a) =>
													a.month === overlay.month,
											);
											if (!covered) return null;

											return (
												<li
													key={p.id}
													className="flex items-center justify-between gap-2 text-sm"
												>
													<button
														className={LINK}
														type="button"
														onClick={() =>
															setOverlay({
																type: "payment",
																id: p.id,
															})
														}
													>
														<bdi>{p.id}</bdi>
													</button>
													{money(covered.amount)}
												</li>
											);
										},
									)}
								</ul>
								{!entry.paid && (
									<p className={`mt-2 text-sm ${MUTED}`}>
										{t.details.noMonthPayments}
									</p>
								)}
							</>
						)}

						{overlay.type === "payment" && payment && (
							<>
								<Summary
									items={[
										[t.apartment, payment.apartment],
										[
											t.details.received,
											money(payment.amount),
										],
										[
											t.details.paymentDate,
											formatDate(payment.date),
										],
									]}
								/>
								{payment.reversal && (
									<div className="mt-4 rounded-xl bg-[#faeee8] p-4 text-sm text-[#873d2d]">
										<strong>
											{interpolate(t.details.reversedOn, {
												date: formatDate(
													payment.reversal.date,
												),
											})}
										</strong>
										<p
											className="mt-1 wrap-break-word"
											dir="auto"
										>
											{payment.reversal.reason}
										</p>
										<p className="mt-1">
											{t.details.reversedNote}
										</p>
									</div>
								)}
								{payment.original && (
									<details className="mt-4 rounded-xl bg-[#f7f8f4] px-4 text-sm">
										<summary
											className={`min-h-11 cursor-pointer py-3 font-bold ${FOCUS}`}
										>
											{t.details.originalAllocation}
										</summary>
										<Allocations items={payment.original} />
									</details>
								)}
								<h3 className={`mt-5 ${TITLE}`}>
									{t.details.coveredMonths}
								</h3>
								<Allocations items={payment.allocations} />
								<Actions>
									<button
										className={BUTTON}
										type="button"
										onClick={() =>
											openHistory(payment.apartment)
										}
									>
										{t.details.apartmentHistory}
									</button>
									{manager && !payment.reversal && (
										<button
											className={BUTTON}
											type="button"
											onClick={() =>
												setOverlay({
													type: "reverse",
													id: payment.id,
												})
											}
										>
											{t.reversal.title}
										</button>
									)}
								</Actions>
							</>
						)}

						{overlay.type === "reverse" &&
							manager &&
							payment &&
							!payment.reversal && (
								<form
									onSubmit={(e) => {
										e.preventDefault();
										const reason = String(
											new FormData(e.currentTarget).get(
												"reason",
											) ?? "",
										).trim();
										if (!reason) return;

										setLedger({
											...ledger,
											payments: ledger.payments.map(
												(p) =>
													p.id === payment.id
														? {
																...p,
																reversal: {
																	date: DATE,
																	reason,
																},
															}
														: p,
											),
										});
										setNotice({
											key: "reversed",
											id: payment.id,
										});
										close();
									}}
								>
									<p className={`mb-5 text-sm ${MUTED}`}>
										{interpolate(t.reversal.description, {
											id: payment.id,
											apartment: payment.apartment,
											amount: money(payment.amount),
										})}
									</p>

									<Field label={t.reversal.reason}>
										<textarea
											className={`${FIELD} min-h-24 w-full`}
											name="reason"
											required
											dir="auto"
											onInput={(e) => {
												const input = e.currentTarget;
												input.setCustomValidity(
													input.value.trim()
														? ""
														: t.reversal.reason,
												);
											}}
										/>
									</Field>

									<Actions>
										<button
											className={BUTTON}
											type="button"
											onClick={close}
										>
											{t.reversal.cancel}
										</button>
										<button
											className={`${PRIMARY} bg-[#873d2d]!`}
											type="submit"
										>
											{t.reversal.confirm}
										</button>
									</Actions>
								</form>
							)}
					</div>
				</Dialog>
			)}
		</main>
	);
}
