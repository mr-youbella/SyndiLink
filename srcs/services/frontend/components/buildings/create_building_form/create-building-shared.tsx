import { BuildingLogo } from "@/components/ui/building-logo";
import type { ChangeEventHandler, InputHTMLAttributes, ReactNode } from 'react';
import { Layers, MapPin, Wallet } from 'lucide-react';
import { messages } from '@/lib/langs/messages';
import { useLanguage } from '@/lib/langs/language-provider';

export const card =
	'rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-7';

export const input =
	'mt-2 min-h-12 w-full rounded-xl border border-[#7b8c81] bg-white px-3.5 py-3 text-sm placeholder:text-[#68766e]';

export const button =
	'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#7b8c81] bg-white px-4 py-2 text-sm font-bold text-[#183d35] hover:bg-[#eef4ee] disabled:cursor-not-allowed disabled:opacity-60';

export const muted = 'text-sm text-[#5b6961]';

export const sections = [
	{ id: 'details', Icon: BuildingLogo },
	{ id: 'location', Icon: MapPin },
	{ id: 'structure', Icon: Layers },
	{ id: 'contribution', Icon: Wallet },
] as const;

export const cities = [
	['Casablanca', 'الدار البيضاء'],
	['Rabat', 'الرباط'],
	['Marrakech', 'مراكش'],
	['Tanger', 'طنجة'],
	['Fès', 'فاس'],
	['Agadir', 'أكادير'],
	['Khouribga', 'خريبكة'],
	['Meknès', 'مكناس'],
	['Oujda', 'وجدة'],
	['Salé', 'سلا'],
	['Tétouan', 'تطوان'],
] as const;

export const initial = {
	name: '',
	description: '',
	city: '',
	neighborhood: '',
	street: '',
	number: '',
	postal: '',
	lat: '',
	lng: '',
	fee: '',
};

export const ground = [
	{
		id: 0,
		units: ['01', '02'],
	},
];

export type SectionId =
	(typeof sections)[number]['id'];

export type Role = 'owner' | 'syndic';

export type ImageError =
	| 'invalidImage'
	| 'imagePreviewError';

export type GpsStatus =
	| 'gpsUnavailable'
	| 'gpsFinding'
	| 'gpsSuccess'
	| 'gpsError';

export type SubmitStatus =
	| 'missingDetails'
	| 'invalidApartments'
	| 'incompleteGps'
	| 'validated';


export type PluralCategory = ReturnType<
	Intl.PluralRules['select']
>;

export type PluralForms = {
	other: string;
} & Partial<Record<PluralCategory, string>>;

export type BuildingData = typeof initial;

export type Floor = {
	id: number;
	units: string[];
};

export type CreateBuildingTranslations =
	(typeof messages)[keyof typeof messages]['createBuilding'];

export type BindField = (
	key: keyof BuildingData,
) => {
	value: string;
	onChange: ChangeEventHandler<
		HTMLInputElement | HTMLTextAreaElement
	>;
};

export function interpolate(
	template: string,
	values: Record<string, string>,
) {
	return template.replace(
		/\{(\w+)\}/g,
		(placeholder, key: string) =>
			values[key] ?? placeholder,
	);
}

export function Field({
	label,
	optionalLabel,
	suffix,
	...props
}: InputHTMLAttributes<HTMLInputElement> & {
	label: string;
	optionalLabel: string;
	suffix?: string;
}) {

	const {lang} = useLanguage();
	return (
		<label className="block min-w-0 text-sm font-bold">
			{label}{' '}

			{props.required ? (
				<span
					aria-hidden="true"
					className="text-[#873d2d]"
				>
					*
				</span>
			) : (
				<span
					className={`ms-1 font-medium ${muted}`}
				>
					{optionalLabel}
				</span>
			)}

			<span className="relative block">
				<input
					{...props}
					className={`${input} ${suffix ? 'pe-16' : ''
						}`}
				/>

				{suffix && (
					<bdi className={`pointer-events-none absolute ${lang === "ar" ? "inset-s-4" : "inset-e-4"} top-6 text-[#5b6961]`}>
						{suffix}
					</bdi>
				)}
			</span>
		</label>
	);
}

export function Section({
	id,
	title,
	note,
	requiredLabel,
	children,
}: {
	id: SectionId;
	title: string;
	note: string;
	requiredLabel?: string;
	children: ReactNode;
}) {
	const Icon = sections.find(
		(section) => section.id === id,
	)!.Icon;

	return (
		<section
			id={id}
			aria-labelledby={`${id}-title`}
			className={card}
		>
			<div className="flex items-start gap-3">
				<span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eaf0e8] text-[#183d35]">
					<Icon
						className="size-5"
						aria-hidden="true"
					/>
				</span>

				<div className="min-w-0">
					<h2
						id={`${id}-title`}
						className="text-lg font-extrabold text-[#183d35]"
					>
						{title}
					</h2>

					<p className={muted}>
						{note}
					</p>
				</div>

				{requiredLabel && (
					<span className="ms-auto hidden rounded-full bg-[#eef4ee] px-3 py-1 text-xs font-bold sm:block">
						{requiredLabel}
					</span>
				)}
			</div>

			<div className="mt-6">
				{children}
			</div>
		</section>
	);
}
