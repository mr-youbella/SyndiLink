import type { ChangeEvent } from "react";
import { isLang, messages } from "@/lib/langs/messages";

export type BuildingDetails = {
	name: string;
	description: string;
	city: string;
	neighborhood: string;
	streetAddress: string;
	buildingNumber: string;
	postalCode: string;
	latitude: string;
	longitude: string;
	cover: string;
};

export type FieldKey = keyof BuildingDetails;

export function resolveLocale(lang: string) {
	return isLang(lang) ? lang : "en";
}

export type Locale = ReturnType<typeof resolveLocale>;
export type SettingsText = (typeof messages)[Locale]["settings"];

export const surface = "min-w-0 rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-6";
export const muted = "text-sm leading-relaxed text-[#5b6961]";
export const danger = "text-[#873d2d]";
export const action = "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-center text-sm font-bold disabled:cursor-not-allowed disabled:bg-[#f7f8f4] disabled:text-[#5b6961]";
export const outline = `${action} border border-[#7b8c81] text-[#183d35] hover:bg-[#f7f8f4]`;
export const primary = `${action} bg-[#183d35] text-white hover:bg-[#245f51]`;
export const page = "min-w-0 bg-[#f7f8f4] px-4 py-6 text-start text-[#183d35] [font-family:Manrope,'Noto_Sans_Arabic',sans-serif] sm:px-6 sm:py-8 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-[#245f51]";

export function Heading({ title, description, id }: {
	title: string;
	description: string;
	id?: string;
}) {
	return (
		<div>
			<h2 id={id} className="text-lg font-extrabold">{title}</h2>
			<p className={`mt-1 ${muted}`}>{description}</p>
		</div>
	);
}

type FieldProps = {
	id: string;
	label: string;
	value: string;
	onChange: (value: string) => void;
	required?: boolean;
	optional?: boolean;
	multiline?: boolean;
	decimal?: boolean;
	className?: string;
	hint?: string;
	error?: string;
	requiredLabel: string;
	optionalLabel: string;
};

export function Field({
	id, label, value, onChange, required, optional, multiline, decimal,
	className, hint, error, requiredLabel, optionalLabel,
}: FieldProps) {
	const props = {
		id, value, required,
		dir: "auto" as const,
		onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
			onChange(event.currentTarget.value),
		"aria-invalid": error ? true : undefined,
		"aria-describedby":
			[hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined,
		className: `mt-2 block min-h-11 w-full min-w-0 rounded-xl border bg-white px-3 py-2 text-sm text-[#1f2925] disabled:bg-[#f7f8f4] disabled:text-[#5b6961] ${error ? "border-[#873d2d]" : "border-[#7b8c81]"
			}`,
	};

	return (
		<div className={className}>
			<label htmlFor={id} className="block text-sm font-bold">
				{label}
				{(required || optional) && (
					<span className="font-normal text-[#5b6961]">
						{" "}({required ? requiredLabel : optionalLabel})
					</span>
				)}
			</label>
			{multiline
				? <textarea {...props} rows={3} maxLength={500} />
				: <input {...props} inputMode={decimal ? "decimal" : undefined} />}
			{hint && <p id={`${id}-hint`} className={`mt-2 ${muted}`}>{hint}</p>}
			{error && (
				<p id={`${id}-error`} className={`mt-2 text-sm font-semibold ${danger}`}>
					{error}
				</p>
			)}
		</div>
	);
}

export function formatMemberSince(date: string | undefined, locale: Locale, fallback: string) {
	if (!date) return fallback;
	const joined = new Date(date);
	return Number.isNaN(joined.getTime())
		? fallback
		: new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(joined);
}