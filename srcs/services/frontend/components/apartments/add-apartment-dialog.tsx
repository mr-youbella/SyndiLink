import { ApartmentAssignmentFields } from "./apartment-assignment-fields";
import { X } from "lucide-react";
import { useEffect, useRef, useState, type SubmitEvent } from "react";
import type { Apartment, Floor, ApartmentMember, ApartmentAssignment } from "@/lib/apartments/building-apartments";
import { useLanguage } from "@/lib/langs/language-provider";

export function AddApartmentDialog({ floor, apartments, availableMembers, onClose, onAdd, }: { floor: Floor; apartments: Apartment[]; availableMembers: ApartmentMember[]; onClose: () => void; onAdd: (number: string, assignment: ApartmentAssignment) => Promise<void>; }) {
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
		const number = String(form.get("number") ?? "").trim();
		if (!number || apartments.some((apartment) => apartment.number.toLowerCase() === number.toLowerCase())) {
			setError(number ? apartmentsText.apartmentExists : apartmentsText.apartmentNumberRequired);
			return;
		}
		const assignmentStatus = String(form.get("assignmentStatus"));
		const assignment: ApartmentAssignment = {
			memberIds: assignmentStatus === "registered" ? form.getAll("memberIds").map(String) : [],
			external_name: assignmentStatus === "unregistered" ? String(form.get("externalName") ?? "").trim() : null,
		};
		if (assignmentStatus === "registered" && assignment.memberIds.length === 0) {
			setError(apartmentsText.selectMembers);
			return;
		}
		if (assignmentStatus === "unregistered" && !assignment.external_name) {
			setError(apartmentsText.ownerRequired);
			return;
		}
		setIsSaving(true);
		setError("");
		try {
			await onAdd(number, assignment);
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
					{apartmentsText.addApartment}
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
			<p className="mt-2 text-sm text-[#5b6961]">{apartmentsText.floor.replace("{number}", String(floor.number))}</p>
			<form onSubmit={submit} aria-busy={isSaving} className="mt-4">
				<fieldset disabled={isSaving} className="space-y-4">
					<div>
						<label htmlFor="new-apartment-number" className="text-sm font-bold text-[#183d35]">
							{apartmentsText.apartmentNumber}
						</label>
						<input
							id="new-apartment-number"
							name="number"
							type="text"
							defaultValue={""}
							required
							maxLength={50}
							dir="auto"
							className="mt-2 min-h-11 w-full rounded-xl border border-[#7b8c81] bg-white px-3 py-2 text-base text-[#1f2925] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-sm"
						/>
					</div>
					<ApartmentAssignmentFields members={availableMembers} />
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
							{isSaving ? t.calendar.saving : apartmentsText.addApartment}
						</button>
					</div>
				</fieldset>
			</form>
		</dialog>
	);
}
