"use client";

import { useId, useRef, useState, type SubmitEvent } from "react";
import type { PollLocale } from "./poll-card";
import {
	DAY,
	FIELD,
	MUTED,
	PRIMARY,
	SECONDARY,
	localDateTime,
	readDraft,
	type Draft,
	type Poll,
} from "./poll-shared";

type ValidationError =
	"question" | "description" | "options" | "closing" | "fallback";

export type PollFormCopy = {
	question: string;
	questionPlaceholder: string;
	description: string;
	descriptionPlaceholder: string;
	votingOptions: string;
	optionsHint: string;
	optionLabel: string;
	removeOption: string;
	addOption: string;
	optionCount: string;
	closingDate: string;
	closingHint: string;
	cancel: string;
	saveChanges: string;
	publish: string;
	errors: Record<ValidationError, string>;
};

type PollFormProps = {
	poll?: Poll;
	now: number;
	locale: PollLocale;
	copy: PollFormCopy;
	onSave: (draft: Draft) => Promise<void>;
	onClose: () => void;
};

type FormError =
	| { kind: "validation"; key: ValidationError }
	| { kind: "save"; message: string };

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 10;

export default function PollForm({
	poll,
	now,
	locale,
	copy,
	onSave,
	onClose,
}: PollFormProps) {
	const id = useId();
	const initialOptions = poll
		? poll.options.map((option) => option.label)
		: ["", ""];
	const [options, setOptions] = useState(() =>
		initialOptions.map((value, key) => ({ key, value })),
	);
	const nextKey = useRef(initialOptions.length);
	const [error, setError] = useState<FormError | null>(null);
	const number = new Intl.NumberFormat(locale);

	function focusOption(key: number) {
		requestAnimationFrame(() => {
			document.getElementById(`${id}-option-${key}`)?.focus();
		});
	}

	async function submit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();

		const form = event.currentTarget;
		const data = new FormData(form);
		const current = Date.now();
		const question = String(data.get("question") ?? "").trim();
		const description = String(data.get("description") ?? "").trim();
		const choices = data
			.getAll("option")
			.map((value) => String(value).trim());
		const closing = new Date(String(data.get("closing") ?? "")).getTime();

		if (!question || question.length > 240) {
			setError({ kind: "validation", key: "question" });
			form.querySelector<HTMLInputElement>('[name="question"]')?.focus();
			return;
		}

		if (description.length > 1000) {
			setError({ kind: "validation", key: "description" });
			form.querySelector<HTMLTextAreaElement>(
				'[name="description"]',
			)?.focus();
			return;
		}

		const seen = new Set<string>();
		const invalidOption = choices.findIndex((choice) => {
			const normalized = choice.toLowerCase();
			if (!choice || choice.length > 100 || seen.has(normalized)) {
				return true;
			}
			seen.add(normalized);
			return false;
		});

		if (
			choices.length < MIN_OPTIONS ||
			choices.length > MAX_OPTIONS ||
			invalidOption !== -1
		) {
			setError({ kind: "validation", key: "options" });
			const option = options[invalidOption >= 0 ? invalidOption : 0];
			if (option) focusOption(option.key);
			return;
		}

		if (!Number.isFinite(closing) || closing <= current) {
			setError({ kind: "validation", key: "closing" });
			form.querySelector<HTMLInputElement>('[name="closing"]')?.focus();
			return;
		}

		let draft: Draft;

		try {
			draft = readDraft(form, current);
		} catch {
			setError({ kind: "validation", key: "fallback" });
			return;
		}

		setError(null);

		try {
			await onSave(draft);
		} catch (err) {
			// Dans Polls, onSave fournit déjà des messages traduits.
			setError(
				err instanceof Error && err.message
					? { kind: "save", message: err.message }
					: { kind: "validation", key: "fallback" },
			);
		}
	}

	return (
		<form
			lang={locale}
			dir={locale === "ar" ? "rtl" : "ltr"}
			noValidate
			onSubmit={submit}
			className="space-y-5"
		>
			<label className="grid gap-2 text-sm font-bold">
				{copy.question}
				<input
					name="question"
					data-initial-focus
					required
					maxLength={240}
					defaultValue={poll?.question}
					className={FIELD}
					placeholder={copy.questionPlaceholder}
				/>
			</label>

			<label className="grid gap-2 text-sm font-bold">
				{copy.description}
				<textarea
					name="description"
					rows={3}
					maxLength={1000}
					defaultValue={poll?.description}
					className={FIELD}
					placeholder={copy.descriptionPlaceholder}
				/>
			</label>

			<fieldset className="min-w-0">
				<legend className="text-sm font-bold">
					{copy.votingOptions}
				</legend>
				<p
					id={`${id}-options-hint`}
					className={`mb-3 mt-2 text-sm ${MUTED}`}
				>
					{copy.optionsHint}
				</p>

				<div className="space-y-3">
					{options.map((option, index) => {
						const displayNumber = number.format(index + 1);

						return (
							<div
								key={option.key}
								className="flex items-end gap-2"
							>
								<label className="grid min-w-0 flex-1 gap-2 text-sm font-semibold">
									{copy.optionLabel.replace(
										"{number}",
										displayNumber,
									)}
									<input
										id={`${id}-option-${option.key}`}
										name="option"
										required
										maxLength={100}
										className={FIELD}
										aria-describedby={`${id}-options-hint`}
										value={option.value}
										onChange={(event) => {
											const value =
												event.currentTarget.value;
											setOptions((items) =>
												items.map((item) =>
													item.key === option.key
														? { ...item, value }
														: item,
												),
											);
										}}
									/>
								</label>

								<button
									type="button"
									className={`${SECONDARY} size-11 shrink-0 px-0`}
									aria-label={copy.removeOption.replace(
										"{number}",
										displayNumber,
									)}
									disabled={options.length <= MIN_OPTIONS}
									onClick={() => {
										const remaining = options.filter(
											(item) => item.key !== option.key,
										);
										setOptions(remaining);

										const next =
											remaining[
											Math.min(
												index,
												remaining.length - 1,
											)
											];
										if (next) focusOption(next.key);
									}}
								>
									<span aria-hidden="true">×</span>
								</button>
							</div>
						);
					})}
				</div>

				<div className="mt-3 flex flex-wrap items-center justify-between gap-3">
					<button
						type="button"
						className={SECONDARY}
						disabled={options.length >= MAX_OPTIONS}
						onClick={() => {
							const key = nextKey.current++;
							setOptions((items) => [
								...items,
								{ key, value: "" },
							]);
							focusOption(key);
						}}
					>
						{copy.addOption}
					</button>

					<span role="status" className={`text-sm ${MUTED}`}>
						{copy.optionCount
							.replace("{count}", number.format(options.length))
							.replace("{max}", number.format(MAX_OPTIONS))}
					</span>
				</div>
			</fieldset>

			<label className="grid gap-2 text-sm font-bold">
				{copy.closingDate}
				<input
					name="closing"
					type="datetime-local"
					required
					className={FIELD}
					min={localDateTime(now)}
					defaultValue={localDateTime(
						poll?.closesAt ?? now + 7 * DAY,
					)}
					aria-describedby={`${id}-closing-hint`}
				/>
			</label>

			<p id={`${id}-closing-hint`} className={`text-sm ${MUTED}`}>
				{copy.closingHint}
			</p>

			{error && (
				<p
					role="alert"
					className="rounded-xl bg-[#faeee8] p-3 text-sm text-[#873d2d]"
				>
					{error.kind === "validation"
						? copy.errors[error.key]
						: error.message}
				</p>
			)}

			<div className="flex flex-wrap justify-end gap-3 border-t border-[#dce5dd] pt-5">
				<button type="button" className={SECONDARY} onClick={onClose}>
					{copy.cancel}
				</button>
				<button type="submit" className={PRIMARY}>
					{poll ? copy.saveChanges : copy.publish}
				</button>
			</div>
		</form>
	);
}
