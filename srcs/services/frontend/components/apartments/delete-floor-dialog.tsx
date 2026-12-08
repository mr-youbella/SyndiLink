import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Floor } from "@/lib/apartments/building-apartments.mock";
import { useLanguage } from "@/lib/langs/language-provider";

export function DeleteFloorDialog({ floor, onClose, onDelete }: { floor: Floor; onClose: () => void; onDelete: () => void }) {
	const { lang, t } = useLanguage();
	const apartmentsText = t.apartments;
	const modal = useRef<HTMLDialogElement>(null);
	const number = new Intl.NumberFormat(lang);
	const floorLabel = floor.number === 0 ? apartmentsText.groundFloor : apartmentsText.floor.replace("{number}", number.format(floor.number));

	useEffect(() => {
		const dialog = modal.current;
		if (!dialog)
			return;

		const previousFocus = document.activeElement;
		const previousOverflow = document.body.style.overflow;
		dialog.showModal();
		dialog.querySelector<HTMLButtonElement>("[name='cancel']")?.focus();
		document.body.style.overflow = "hidden";

		return () => {
			dialog.close();
			document.body.style.overflow = previousOverflow;
			requestAnimationFrame(() => {
				if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
					previousFocus.focus();
					return;
				}
				document.getElementById("apartments-title")?.focus();
			});
		};
	}, []);

	return (
		<dialog
			ref={modal}
			role="alertdialog"
			aria-labelledby="delete-floor-title"
			aria-describedby="delete-floor-description"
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
				<h2 id="delete-floor-title" className="text-xl font-extrabold text-[#183d35]">
					{apartmentsText.deleteFloor}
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
			<p id="delete-floor-description" className="mt-4 text-sm leading-relaxed text-[#5b6961]">
				{apartmentsText.deleteFloorPrompt.replace("{floor}", floorLabel)}
			</p>
			<div className="mt-5 flex flex-wrap justify-end gap-3 border-t border-[#dce5dd] pt-4">
				<button
					type="button"
					name="cancel"
					onClick={onClose}
					className="min-h-11 cursor-pointer rounded-xl border border-[#7b8c81] px-4 py-2 text-sm font-bold text-[#183d35] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
				>
					{apartmentsText.cancel}
				</button>
				<button
					type="button"
					onClick={onDelete}
					disabled={floor.apartments.length > 0}
					className="min-h-11 cursor-pointer rounded-xl bg-[#873d2d] px-4 py-2 text-sm font-bold text-white hover:bg-[#6e3023] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#873d2d] disabled:cursor-not-allowed disabled:opacity-60"
				>
					{apartmentsText.deleteFloor}
				</button>
			</div>
		</dialog>
	);
}
