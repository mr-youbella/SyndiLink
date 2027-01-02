import { X } from "lucide-react";
import { useEffect, useRef, useState, type SubmitEvent } from "react";
import type { Floor } from "@/lib/apartments/building-apartments";
import { useLanguage } from "@/lib/langs/language-provider";

export function FloorDialog({ floors, floor, onClose, onSave, }: { floors: Floor[]; floor?: Floor; onClose: () => void; onSave: (floorNumber: number, numbers: string[]) => Promise<void>; }) {
	const { t } = useLanguage();
	const apartmentsText = t.apartments;
	const modal = useRef<HTMLDialogElement>(null);
	const [error, setError] = useState("");
	const [isSaving, setIsSaving] = useState(false);

	useEffect(() => {
		const dialog = modal.current;
		if (!dialog)
			return;

		const previousFocus = document.activeElement;
		const previousOverflow = document.body.style.overflow;
		dialog.showModal();
		dialog.querySelector("input")?.focus();
		document.body.style.overflow = "hidden";

		return () => {
			dialog.close();
			document.body.style.overflow = previousOverflow;

			if (previousFocus instanceof HTMLElement && previousFocus.isConnected)
				previousFocus.focus();
			else
				document.getElementById("apartments-title")?.focus();
		};
	}, []);

	async function submit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		if (isSaving)
			return;
		const form = new FormData(event.currentTarget);
		const floorNumber = Number(form.get("floorNumber"));
		const numbers = String(form.get("apartments") ?? "").split("\n").map((number) => number.trim()).filter(Boolean);
		if (!Number.isInteger(floorNumber) || floorNumber < 0) {
			setError(apartmentsText.floorNumberInvalid);
			return;
		}
		if (floors.some((item) => item.number === floorNumber && item.id !== floor?.id)) {
			setError(apartmentsText.floorExists);
			return;
		}
		if (!floor && numbers.length === 0) {
			setError(apartmentsText.floorApartmentsRequired);
			return;
		}
		setIsSaving(true);
		setError("");
		try {
			await onSave(floorNumber, numbers);
		} catch (error) {
			setError(error instanceof Error ? error.message : apartmentsText.saveError);
		} finally {
			setIsSaving(false);
		}
	}

	return (
		<dialog
			ref={modal}
			aria-labelledby="apartment-form-title"
			onCancel={(event) => {
				event.preventDefault();
				if (!isSaving)
					onClose();
			}}
			onClick={(event) => {
				if (event.target === event.currentTarget && !isSaving)
					onClose();
			}}
			className="m-auto max-h-[85dvh] w-11/12 max-w-lg overflow-y-auto rounded-2xl border border-[#dce5dd] bg-white p-5 text-[#1f2925] shadow-xl backdrop:bg-[#1f2925]/45 sm:p-6"
		>
			<div className="flex items-start justify-between gap-3">
				<h2 id="apartment-form-title" className="text-xl font-extrabold text-[#183d35]">
					{floor ? apartmentsText.editFloor : apartmentsText.addFloor}
				</h2>
				<button
					type="button"
					disabled={isSaving}
					onClick={onClose}
					aria-label={t.close}
					className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-[#183d35] focus-visible:outline-2 focus-visible:outline-[#245f51]"
				>
					<X aria-hidden="true" className="size-5" />
				</button>
			</div>
			<form onSubmit={submit} aria-busy={isSaving} className="mt-4">
				<fieldset disabled={isSaving} className="space-y-4">
					<div>
						<label htmlFor="floor-number" className="text-sm font-bold text-[#183d35]">
							{apartmentsText.floorNumber}
						</label>
						<input
							id="floor-number"
							name="floorNumber"
							type="number"
							defaultValue={floor?.number ?? Math.max(-1, ...floors.map((floor) => floor.number)) + 1}
							required
							min={0}
							max={2147483647}
							step={1}
							className="mt-2 min-h-11 w-full rounded-xl border border-[#7b8c81] bg-white px-3 py-2 text-base text-[#1f2925] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-sm"
						/>
					</div>
					{!floor && (
						<div>
							<label htmlFor="floor-apartments" className="text-sm font-bold text-[#183d35]">
								{apartmentsText.floorApartments}
							</label>
							<textarea
								id="floor-apartments"
								name="apartments"
								required
								rows={3}
								className="mt-2 min-h-11 w-full rounded-xl border border-[#7b8c81] bg-white px-3 py-2 text-base text-[#1f2925] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-sm"
							/>
							<p className="mt-2 text-xs text-[#5b6961]">{apartmentsText.floorApartmentsHint}</p>
						</div>
					)}
					<p role="alert" className="text-sm text-[#873d2d]">
						{error}
					</p>
					<div className="flex flex-wrap justify-end gap-3 border-t border-[#dce5dd] pt-4">
						<button
							type="button"
							onClick={onClose}
							className="min-h-11 rounded-xl border border-[#7b8c81] px-4 py-2 text-sm font-bold text-[#183d35] focus-visible:outline-2 focus-visible:outline-[#245f51]"
						>
							{apartmentsText.cancel}
						</button>
						<button
							type="submit"
							className="min-h-11 cursor-pointer rounded-xl bg-[#183d35] px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
						>
							{isSaving ? t.calendar.saving : floor ? apartmentsText.saveApartment : apartmentsText.addFloor}
						</button>
					</div>
				</fieldset>
			</form>
		</dialog>
	);
}
