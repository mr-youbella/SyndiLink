import { useState, type SubmitEvent } from "react";
import { messages } from "@/lib/langs/messages";
import type { Locale } from "../buildings/building-settings/shared";
import {
	CUTOFF,
	FIRST,
	feeAt,
	isoMonth,
	monthIndex,
	updateRate,
	type Ledger,
} from "./payments-data";
import {
	Actions,
	BUTTON,
	Dialog,
	FIELD,
	Field,
	MUTED,
	PANEL,
	PRIMARY,
	Summary,
	TITLE,
} from "./payments-ui";

type SettingsProps = {
	locale: Locale;
	ledger: Ledger;
	save: (next: Ledger) => void;
};

const dateLocales = {
	en: "en-GB",
	fr: "fr-FR",
	ar: "ar-MA",
} as const;

export default function Settings({ locale, ledger, save }: SettingsProps) {
	const [draft, setDraft] = useState<{
		start: number;
		amount: number;
	} | null>(null);
	const [hasPrepaidError, setHasPrepaidError] = useState(false);

	const t = messages[locale].contributionSettings;
	const dir = locale === "ar" ? "rtl" : "ltr";
	const intlLocale = dateLocales[locale];

	const configured = ledger.rates.length > 0;
	const startLocked = ledger.payments.length > 0;
	const nextFee = feeAt(ledger, CUTOFF + 1);

	const monthFormatter = new Intl.DateTimeFormat(intlLocale, {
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

	function review(e: SubmitEvent<HTMLFormElement>) {
		e.preventDefault();

		const data = new FormData(e.currentTarget);
		const start = startLocked
			? ledger.start
			: monthIndex(String(data.get("start")));
		const amount = Math.round(Number(data.get("fee")) * 100);

		if (
			start >= FIRST &&
			start <= CUTOFF &&
			amount > 0 &&
			amount <= 100000000
		) {
			setHasPrepaidError(false);
			setDraft({ start, amount });
		}
	}

	function closeDraft() {
		setDraft(null);
		setHasPrepaidError(false);
	}

	function confirm() {
		if (!draft) return;

		const next = updateRate(ledger, draft.start, draft.amount);
		if (!next) {
			setHasPrepaidError(true);
			return;
		}

		closeDraft();
		save(next);
	}

	return (
		<>
			<form className={PANEL} onSubmit={review} lang={locale} dir={dir}>
				<h3 className={TITLE}>{configured ? t.title : t.setupTitle}</h3>
				<p className={`mb-5 mt-2 text-sm ${MUTED}`}>
					{configured ? t.description : t.setupDescription}
				</p>

				<div className="grid gap-4 sm:grid-cols-2">
					<Field label={t.monthlyContribution}>
						<input
							key={nextFee}
							name="fee"
							className={FIELD}
							type="number"
							inputMode="decimal"
							min=".01"
							max="1000000"
							step=".01"
							required
							defaultValue={configured ? nextFee / 100 : ""}
						/>
					</Field>

					<Field label={t.startMonth}>
						<input
							key={ledger.start}
							name="start"
							className={FIELD}
							type="month"
							required
							min={isoMonth(FIRST)}
							max={isoMonth(CUTOFF)}
							defaultValue={isoMonth(ledger.start)}
							readOnly={startLocked}
						/>
					</Field>
				</div>

				{startLocked && (
					<p className={`mt-3 text-sm ${MUTED}`}>{t.startLocked}</p>
				)}

				<Actions>
					<button className={PRIMARY} type="submit">
						{configured ? t.reviewChanges : t.reviewSetup}
					</button>
				</Actions>
			</form>

			{draft && (
				<Dialog
					title={configured ? t.confirmChangeTitle : t.confirmSetupTitle}
					close={closeDraft}
				>
					<div lang={locale} dir={dir}>
						<Summary
							items={[
								[t.newContribution, moneyFormatter.format(draft.amount / 100)],
								[
									t.effectiveMonth,
									formatMonth(configured ? CUTOFF + 1 : draft.start),
								],
							]}
						/>

						{configured && (
							<p className={`mt-4 text-sm ${MUTED}`}>{t.prepaidNotice}</p>
						)}

						{hasPrepaidError && (
							<p role="alert" className="mt-4 text-sm text-[#873d2d]">
								{t.prepaidError}
							</p>
						)}

						<Actions>
							<button type="button" className={BUTTON} onClick={closeDraft}>
								{t.cancel}
							</button>
							<button type="button" className={PRIMARY} onClick={confirm}>
								{configured ? t.confirmChanges : t.confirmSetup}
							</button>
						</Actions>
					</div>
				</Dialog>
			)}
		</>
	);
}
