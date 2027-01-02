import { updateBuilding, uploadBuildingCover } from "@/lib/api/buildings";

import {
	Check,
	Copy,
	Image as ImageIcon,
	LocateFixed,
	MapPin,
	RotateCcw,
	Trash,
} from "lucide-react";
import {
	useId,
	useRef,
	useState,
	type ChangeEvent,
	type SubmitEvent,
} from "react";
import {
	Field,
	Heading,
	action,
	danger,
	muted,
	outline,
	primary,
	surface,
	type BuildingDetails,
	type FieldKey,
	type SettingsText,
} from "./shared";
import Image from "next/image";

const addressFields = [
	{ key: "city", required: true },
	{ key: "neighborhood", required: true },
	{ key: "streetAddress", required: true, className: "sm:col-span-2" },
	{ key: "buildingNumber", required: false },
	{ key: "postalCode", required: false },
] as const;

type Props = {
	saved: BuildingDetails;
	buildingCode: string;
	buildingId?: string;
	editable: boolean;
	text: SettingsText;
	onSave: (details: BuildingDetails) => void;
	onStatus: (message: string) => void;
};

export default function GeneralSettings({
	saved,
	buildingCode,
	buildingId,
	editable,
	text,
	onSave,
	onStatus,
}: Props) {
	const prefix = useId();
	const id = (name: string) => `${prefix}-${name}`;
	const codeInput = useRef<HTMLInputElement>(null);
	const fileInput = useRef<HTMLInputElement>(null);
	const fileRequest = useRef(0);

	const [draft, setDraft] = useState(saved);
	const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
	const [locationError, setLocationError] = useState("");
	const [locating, setLocating] = useState(false);
	const [brokenCover, setBrokenCover] = useState("");
	const [fileName, setFileName] = useState("");
	const [readingCover, setReadingCover] = useState(false);
	const [coverFile, setCoverFile] = useState<File | null>(null);
	const [saving, setSaving] = useState(false);
	const keys = Object.keys(draft) as FieldKey[];
	const dirty = keys.some((key) => draft[key] !== saved[key]);

	function update(key: FieldKey, value: string) {
		setDraft((previous) => ({ ...previous, [key]: value }));
		setErrors((previous) => ({ ...previous, [key]: undefined }));
		onStatus("");
	}

	function field(key: Exclude<FieldKey, "cover">) {
		return {
			id: id(key),
			label: text[key],
			value: draft[key],
			error: errors[key],
			onChange: (value: string) => update(key, value),
			requiredLabel: text.required,
			optionalLabel: text.optional,
		};
	}

	async function copyCode() {
		try {
			await navigator.clipboard.writeText(buildingCode);
			onStatus("Building code copied.");
		} catch {
			codeInput.current?.focus();
			codeInput.current?.select();
			onStatus("Building code selected. Use your keyboard to copy it.");
		}
	}

	function resetFile() {
		fileRequest.current += 1;
		setReadingCover(false);
		setFileName("");
		setCoverFile(null);
		if (fileInput.current) fileInput.current.value = "";
	}

	function chooseCover(event: ChangeEvent<HTMLInputElement>) {
		const file = event.currentTarget.files?.[0];
		if (!file) return;

		const request = ++fileRequest.current;
		event.currentTarget.value = "";
		setReadingCover(false);

		if (
			!["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
			file.size > 5 * 1024 * 1024
		) {
			setErrors((previous) => ({
				...previous,
				cover: "Choose a JPEG, PNG, or WebP image up to 5 MB.",
			}));
			return;
		}

		const reader = new FileReader();
		setReadingCover(true);
		setErrors((previous) => ({ ...previous, cover: undefined }));
		reader.onload = () => {
			if (request !== fileRequest.current) return;
			setReadingCover(false);
			setBrokenCover("");
			setFileName(file.name);
			setCoverFile(file);
			update("cover", String(reader.result));
		};
		reader.onerror = () => {
			if (request !== fileRequest.current) return;
			setReadingCover(false);
			setErrors((previous) => ({
				...previous,
				cover: "This image could not be opened.",
			}));
		};
		reader.readAsDataURL(file);
	}

	function setCoordinates(latitude: string, longitude: string) {
		setDraft((previous) => ({ ...previous, latitude, longitude }));
		setErrors((previous) => ({
			...previous,
			latitude: undefined,
			longitude: undefined,
		}));
		setLocationError("");
		onStatus("");
	}

	function locate() {
		if (!navigator.geolocation) {
			setLocationError(
				"Geolocation is unavailable. Enter the coordinates manually.",
			);
			return;
		}

		setLocating(true);
		setLocationError("");
		navigator.geolocation.getCurrentPosition(
			({ coords }) => {
				setCoordinates(
					coords.latitude.toFixed(6),
					coords.longitude.toFixed(6),
				);
				setLocating(false);
				onStatus("Current coordinates added to the form.");
			},
			() => {
				setLocationError(
					"Could not get your location. Check your permissions or enter the coordinates manually.",
				);
				setLocating(false);
			},
			{ timeout: 10_000 },
		);
	}

	async function save(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!editable || readingCover || locating || saving) return;

		const next = { ...draft };
		const nextErrors: Partial<Record<FieldKey, string>> = {};
		for (const key of keys) next[key] = next[key].trim();

		for (const { key, required } of [
			{ key: "name", required: true } as const,
			...addressFields,
		]) {
			if (required && !next[key])
				nextErrors[key] = `${text[key]}: ${text.required}.`;
		}

		for (const [key, bound, other] of [
			["latitude", 90, "longitude"],
			["longitude", 180, "latitude"],
		] as const) {
			if (!next[key] && next[other]) {
				nextErrors[key] = "Enter both coordinates or leave both empty.";
			} else if (
				next[key] &&
				(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(next[key]) ||
					Math.abs(Number(next[key])) > bound)
			) {
				nextErrors[key] =
					`Enter a number between −${bound} and ${bound}.`;
			}
		}

		setErrors(nextErrors);
		const [first] = Object.keys(nextErrors);
		if (first) {
			onStatus("");
			document.getElementById(id(first))?.focus();
			return;
		}

		if (!buildingId) {
			onSave(next);
			setDraft(next);
			resetFile();
			onStatus("Changes saved in this preview.");
			return;
		}

		try {
			setSaving(true);
			onStatus("");

			let coverUrl = saved.cover;
			if (coverFile) {
				coverUrl = await uploadBuildingCover(coverFile);
			} else if (!next.cover) {
				coverUrl = "";
			}

			const payload = {
				name: next.name,
				description: next.description,
				city: next.city,
				neighborhood: next.neighborhood,
				street: next.streetAddress,
				building_number: next.buildingNumber,
				postal_code: next.postalCode,
				latitude: next.latitude === "" ? null : Number(next.latitude),
				longitude: next.longitude === "" ? null : Number(next.longitude),
				...(coverFile || !next.cover ? { cover_image_url: coverUrl || null } : {}),
			};

			await updateBuilding(buildingId, payload);

			const updatedDetails: BuildingDetails = { ...next, cover: coverUrl };
			setDraft(updatedDetails);
			onSave(updatedDetails);
			resetFile();
			onStatus("Building settings updated successfully.");
		} catch (error) {
			onStatus(error instanceof Error ? error.message : "Failed to update building settings.");
		} finally {
			setSaving(false);
		}
	}

	function discard() {
		setDraft(saved);
		setErrors({});
		setLocationError("");
		resetFile();
		onStatus("Unsaved changes discarded.");
	}

	return (
		<form className="space-y-5" onSubmit={save} noValidate>
			<section aria-labelledby={id("general")} className={surface}>
				<div className="flex flex-wrap items-start justify-between gap-5">
					<Heading
						id={id("general")}
						title={text.generalTitle}
						description={text.generalIntro}
					/>
					<div className="w-full sm:w-auto">
						<label
							htmlFor={id("code")}
							className="block text-sm font-semibold text-[#5b6961]"
						>
							{text.buildingCode}
						</label>
						<div className="mt-1 flex items-center gap-2">
							<input
								ref={codeInput}
								id={id("code")}
								dir="ltr"
								readOnly
								value={buildingCode}
								className="min-h-11 w-36 min-w-0 rounded-lg border border-[#dce5dd] bg-[#f7f8f4] px-3 font-mono text-sm"
							/>
							<button
								type="button"
								onClick={copyCode}
								aria-label={text.copyCode}
								className={`${outline} size-11 shrink-0 px-0`}
							>
								<Copy aria-hidden="true" className="size-4" />
							</button>
						</div>
					</div>
				</div>

				<fieldset disabled={!editable || saving} className="min-w-0">
					<legend className="sr-only">{text.buildingDetails}</legend>
					<div className="mt-6 grid items-center gap-5 border-y border-[#dce5dd] py-5 md:grid-cols-2">
						<div className="overflow-hidden rounded-xl border border-[#dce5dd] bg-[#f7f8f4]">
							{draft.cover && brokenCover !== draft.cover ? (
								<Image
									src={draft.cover}
									alt={text.coverAlt.replace(
										"{name}",
										() => draft.name || saved.name,
									)}
									unoptimized
									width={1200}
									height={675}
									onError={() => setBrokenCover(draft.cover)}
									className="aspect-video w-full object-cover"
								/>
							) : (
								<div
									className={`flex aspect-video flex-col items-center justify-center gap-2 p-4 text-center ${muted}`}
								>
									<ImageIcon
										aria-hidden="true"
										className="size-6 shrink-0"
									/>
									{draft.cover
										? text.coverUnavailable
										: text.noCover}
								</div>
							)}
						</div>

						<div className="min-w-0">
							<label
								htmlFor={id("cover")}
								className="text-sm font-bold"
							>
								{text.cover}{" "}
								<span className="font-normal text-[#5b6961]">
									({text.optional})
								</span>
							</label>
							<p
								id={id("cover-hint")}
								className={`mt-2 ${muted}`}
							>
								{text.coverHint}
							</p>
							<input
								ref={fileInput}
								id={id("cover")}
								type="file"
								accept="image/jpeg,image/png,image/webp"
								onChange={chooseCover}
								aria-invalid={Boolean(errors.cover)}
								aria-describedby={`${id("cover-hint")}${errors.cover ? ` ${id("cover-error")}` : ""}`}
								className="mt-3 block min-h-11 w-full min-w-0 rounded-lg text-sm text-[#5b6961] file:me-3 file:min-h-11 file:rounded-xl file:border file:border-[#7b8c81] file:bg-white file:px-3 file:font-bold file:text-[#183d35]"
							/>
							{errors.cover && (
								<p
									id={id("cover-error")}
									role="alert"
									className={`mt-2 text-sm font-semibold ${danger}`}
								>
									{errors.cover}
								</p>
							)}
							{fileName && (
								<p className={`mt-2 wrap-anywhere ${muted}`}>
									{text.selectedFile.replace(
										"{name}",
										() => fileName,
									)}
								</p>
							)}
							{draft.cover && editable && (
								<button
									type="button"
									onClick={() => {
										resetFile();
										update("cover", "");
									}}
									className={`${action} mt-2 ${danger} hover:underline`}
								>
									<Trash
										aria-hidden="true"
										className="size-4 shrink-0"
									/>{" "}
									{text.removeCover}
								</button>
							)}
						</div>
					</div>
					<Field {...field("name")} required className="mt-5" />
					<Field
						{...field("description")}
						optional
						multiline
						className="mt-5"
						hint={text.descriptionHint}
					/>
				</fieldset>
			</section>

			<fieldset disabled={!editable || saving} className={surface}>
				<legend className="sr-only">{text.addressTitle}</legend>
				<Heading
					title={text.addressTitle}
					description={text.addressIntro}
				/>
				<div className="mt-5 grid gap-5 sm:grid-cols-2">
					{addressFields.map((item) => (
						<Field
							key={item.key}
							{...field(item.key)}
							required={item.required}
							optional={!item.required}
							className={
								"className" in item ? item.className : undefined
							}
						/>
					))}
				</div>
			</fieldset>

			<fieldset disabled={!editable || saving} className={surface}>
				<legend className="sr-only">{text.locationTitle}</legend>
				<div className="flex items-start justify-between gap-3">
					<Heading
						title={text.locationTitle}
						description={text.locationIntro}
					/>
					<MapPin
						aria-hidden="true"
						className="mt-1 size-5 shrink-0 text-[#245f51]"
					/>
				</div>
				<p
					className={`mt-4 rounded-xl bg-[#f7f8f4] px-4 py-3 ${muted}`}
				>
					{text.locationHint}
				</p>
				<div className="mt-4 flex flex-wrap gap-3">
					<button
						type="button"
						disabled={locating}
						onClick={locate}
						className={outline}
					>
						<LocateFixed
							aria-hidden="true"
							className="size-4 shrink-0"
						/>
						{locating ? text.locating : text.useLocation}
					</button>
					<button
						type="button"
						disabled={
							locating || (!draft.latitude && !draft.longitude)
						}
						onClick={() => setCoordinates("", "")}
						className={`${action} text-[#245f51] hover:bg-[#f7f8f4]`}
					>
						{text.clearCoordinates}
					</button>
				</div>
				{locationError && (
					<p
						role="alert"
						className={`mt-2 text-sm font-semibold ${danger}`}
					>
						{locationError}
					</p>
				)}
				<div className="mt-4 grid gap-5 sm:grid-cols-2">
					<Field {...field("latitude")} decimal />
					<Field {...field("longitude")} decimal />
				</div>
			</fieldset>

			<div
				className={`${surface} flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-end`}
			>
				<div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:justify-end">
					<button
						type="button"
						disabled={
							!editable ||
							saving ||
							locating ||
							(!dirty &&
								!readingCover &&
								!Object.values(errors).some(Boolean))
						}
						onClick={discard}
						className={outline}
					>
						<RotateCcw
							aria-hidden="true"
							className="size-4 shrink-0"
						/>{" "}
						{text.discard}
					</button>
					<button
						type="submit"
						disabled={!editable || locating || readingCover || saving}
						className={primary}
					>
						<Check aria-hidden="true" className="size-4 shrink-0" />{" "}
						{saving ? "Saving..." : text.save}
					</button>
				</div>
			</div>
		</form>
	);
}
