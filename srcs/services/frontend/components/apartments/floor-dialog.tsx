import { X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Floor } from "@/lib/apartments/building-apartments.mock";
import { useLanguage } from "@/lib/langs/language-provider";

export function FloorDialog({ floors, onClose, onAdd }: { floors: Floor[]; onClose: () => void; onAdd: (floorNumber: number) => void }) {
	const { t } = useLanguage();
	const apartmentsText = t.apartments;
	const modal = useRef<HTMLDialogElement>(null);
	const [error, setError] = useState("");
	const nextFloorNumber = Math.max(-1, ...floors.map((floor) => floor.number)) + 1;

	useEffect(() => {
		const dialog = modal.current;
		if (!dialog)
			return;

		const previousFocus = document.activeElement;
		const previousOverflow = document.body.style.overflow;
		dialog.showModal();
		document.body.style.overflow = "hidden";

		return () => {
			dialog.close();
			document.body.style.overflow = previousOverflow;
			requestAnimationFrame(() => {
				if (previousFocus instanceof HTMLElement && previousFocus.isConnected)
					previousFocus.focus();
			});
		};
	}, []);

	function submitFloor(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const input = event.currentTarget.elements.namedItem("floorNumber") as HTMLInputElement;
		const floorNumber = Number(input.value);

		if (!input.value.trim() || !Number.isSafeInteger(floorNumber) || floorNumber < 0) {
			setError(apartmentsText.floorNumberInvalid);
			input.focus();
			return;
		}

		if (floors.some((floor) => floor.number === floorNumber)) {
			setError(apartmentsText.floorExists);
			input.focus();
			return;
		}

		onAdd(floorNumber);
	}

	return (
		<dialog
			ref={modal}
			aria-labelledby="floor-dialog-title"
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			onClick={(event) => {
				if (event.target === event.currentTarget)
					onClose();
			}}
			className="m-auto max-h-[85dvh] w-11/12 max-w-lg overflow-y-auto rounded-2xl border border-[#dce5dd] bg-white p-5 text-[#1f2925] shadow-xl backdrop:bg-[#1f2925]/45 sm:p-6"
		>
			<div className="flex items-start justify-between gap-3">
				<h2 id="floor-dialog-title" className="text-xl font-extrabold text-[#183d35]">
					{apartmentsText.addFloor}
				</h2>
				<button
					type="button"
					onClick={onClose}
					aria-label={t.close}
					className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-[#183d35] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
				>
					<X aria-hidden="true" className="size-5" />
				</button>
			</div>
			<form onSubmit={submitFloor} noValidate className="mt-4">
				<label htmlFor="floor-number" className="text-sm font-bold text-[#183d35]">
					{apartmentsText.floorNumber}
				</label>
				<input
					autoFocus
					id="floor-number"
					name="floorNumber"
					type="number"
					min={0}
					step={1}
					required
					defaultValue={nextFloorNumber}
					aria-invalid={error ? true : undefined}
					aria-describedby="floor-number-hint floor-number-error"
					onChange={() => setError("")}
					className="mt-2 min-h-11 w-full rounded-xl border border-[#7b8c81] bg-white px-3 py-2 text-base text-[#1f2925] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-sm"
				/>
				<p id="floor-number-hint" className="mt-2 text-xs leading-relaxed text-[#5b6961]">
					{apartmentsText.floorNumberHint}
				</p>
				<p id="floor-number-error" role="alert" className="mt-2 text-xs font-semibold leading-relaxed text-[#873d2d]">
					{error}
				</p>
				<div className="mt-5 flex flex-wrap justify-end gap-3 border-t border-[#dce5dd] pt-4">
					<button
						type="button"
						onClick={onClose}
						className="min-h-11 cursor-pointer rounded-xl border border-[#7b8c81] px-4 py-2 text-sm font-bold text-[#183d35] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
					>
						{apartmentsText.cancel}
					</button>
					<button
						type="submit"
						className="min-h-11 cursor-pointer rounded-xl bg-[#183d35] px-4 py-2 text-sm font-bold text-white hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
					>
						{apartmentsText.addFloor}
					</button>
				</div>
			</form>
		</dialog>
	);
}
