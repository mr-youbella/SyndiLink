import { X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Apartment, ApartmentOwner, ApartmentStatus, Floor } from "@/lib/apartments/building-apartments.mock";
import { useLanguage } from "@/lib/langs/language-provider";

export function AddApartmentDialog({ floor, apartments, owners, onClose, onAdd }: { floor: Floor; apartments: Apartment[]; owners: ApartmentOwner[]; onClose: () => void; onAdd: (apartment: Apartment) => void }) {
	const { lang, t } = useLanguage();
	const apartmentsText = t.apartments;
	const modal = useRef<HTMLDialogElement>(null);
	const [errors, setErrors] = useState<{ number?: string; owner?: string }>({});
	const [selectedStatus, setSelectedStatus] = useState<ApartmentStatus>("vacant");
	const number = new Intl.NumberFormat(lang);
	const floorLabel = floor.number === 0 ? apartmentsText.groundFloor : apartmentsText.floor.replace("{number}", number.format(floor.number));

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
			requestAnimationFrame(() => {
				if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
					previousFocus.focus();
					return;
				}
				document.getElementById("apartments-title")?.focus();
			});
		};
	}, []);

	function submitApartment(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const input = event.currentTarget.elements.namedItem("apartmentNumber") as HTMLInputElement;
		const apartmentNumber = input.value.trim();

		if (!apartmentNumber) {
			setErrors({ number: apartmentsText.apartmentNumberRequired });
			input.focus();
			return;
		}

		if (apartments.some((apartment) => apartment.number.toLowerCase() === apartmentNumber.toLowerCase())) {
			setErrors({ number: apartmentsText.apartmentExists });
			input.focus();
			return;
		}

		const form = event.currentTarget;
		const formData = new FormData(form);
		const ownerId = String(formData.get("ownerId") ?? "");
		const ownerName = String(formData.get("ownerName") ?? "").trim();

		if (selectedStatus === "registered" && !owners.some((owner) => owner.id === ownerId)) {
			setErrors({ owner: apartmentsText.ownerInvalid });
			form.querySelector<HTMLSelectElement>("[name='ownerId']")?.focus();
			return;
		}

		if (selectedStatus === "unregistered" && !ownerName) {
			setErrors({ owner: apartmentsText.ownerRequired });
			form.querySelector<HTMLInputElement>("[name='ownerName']")?.focus();
			return;
		}

		onAdd({
			id: `${floor.id}-apartment-${apartmentNumber}`,
			number: apartmentNumber,
			occupied: selectedStatus !== "vacant",
			ownerId: selectedStatus === "registered" ? ownerId : null,
			ownerName: selectedStatus === "unregistered" ? ownerName : undefined,
		});
	}

	return (
		<dialog
			ref={modal}
			aria-labelledby="add-apartment-title"
			aria-describedby="add-apartment-floor"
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
				<div>
					<h2 id="add-apartment-title" className="text-xl font-extrabold text-[#183d35]">
						{apartmentsText.addApartment}
					</h2>
					<p id="add-apartment-floor" className="mt-1 text-sm text-[#5b6961]">
						{floorLabel}
					</p>
				</div>
				<button
					type="button"
					onClick={onClose}
					aria-label={t.close}
					className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-[#183d35] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
				>
					<X aria-hidden="true" className="size-5" />
				</button>
			</div>
			<form onSubmit={submitApartment} noValidate className="mt-4">
				<label htmlFor="new-apartment-number" className="text-sm font-bold text-[#183d35]">
					{apartmentsText.apartmentNumber}
				</label>
				<input
					id="new-apartment-number"
					name="apartmentNumber"
					required
					maxLength={20}
					dir="auto"
					autoComplete="off"
					aria-invalid={errors.number ? true : undefined}
					aria-describedby="apartment-number-hint apartment-number-error"
					onChange={() => setErrors({})}
					className="mt-2 min-h-11 w-full rounded-xl border border-[#7b8c81] bg-white px-3 py-2 text-base text-[#1f2925] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-sm"
				/>
				<p id="apartment-number-hint" className="mt-2 text-xs leading-relaxed text-[#5b6961]">
					{apartmentsText.apartmentNumberHint}
				</p>
				<p id="apartment-number-error" role="alert" className="mt-2 text-xs font-semibold leading-relaxed text-[#873d2d]">
					{errors.number}
				</p>
				<div className="mt-4">
					<label htmlFor="new-apartment-status" className="text-sm font-bold text-[#183d35]">
						{apartmentsText.status}
					</label>
					<select
						id="new-apartment-status"
						value={selectedStatus}
						onChange={(event) => {
							const status = event.target.value;
							if (status !== "vacant" && status !== "registered" && status !== "unregistered")
								return;
							setSelectedStatus(status);
							setErrors({});
						}}
						className="mt-2 min-h-11 w-full rounded-xl border border-[#7b8c81] bg-white px-3 py-2 text-base text-[#1f2925] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-sm"
					>
						<option value="vacant">{apartmentsText.statuses.vacant}</option>
						<option value="unregistered">{apartmentsText.statuses.unregistered}</option>
						<option value="registered">{apartmentsText.statuses.registered}</option>
					</select>
				</div>
				{selectedStatus === "vacant" && <p className="mt-2 text-xs leading-relaxed text-[#5b6961]">{apartmentsText.vacantHint}</p>}
				{selectedStatus === "registered" && (
					<div className="mt-4">
						<label htmlFor="new-apartment-owner" className="text-sm font-bold text-[#183d35]">
							{apartmentsText.registeredOwner}
						</label>
						<select
							id="new-apartment-owner"
							name="ownerId"
							required
							defaultValue=""
							aria-invalid={errors.owner ? true : undefined}
							aria-describedby="new-apartment-owner-error"
							onChange={() => setErrors({})}
							className="mt-2 min-h-11 w-full rounded-xl border border-[#7b8c81] bg-white px-3 py-2 text-base text-[#1f2925] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-sm"
						>
							<option value="">{apartmentsText.chooseOwner}</option>
							{owners.map((owner) => (
								<option key={owner.id} value={owner.id}>
									{owner.name}
								</option>
							))}
						</select>
					</div>
				)}
				{selectedStatus === "unregistered" && (
					<div className="mt-4">
						<label htmlFor="new-apartment-owner-name" className="text-sm font-bold text-[#183d35]">
							{apartmentsText.ownerName}
						</label>
						<input
							id="new-apartment-owner-name"
							name="ownerName"
							required
							maxLength={120}
							dir="auto"
							aria-invalid={errors.owner ? true : undefined}
							aria-describedby="new-apartment-owner-error"
							onChange={() => setErrors({})}
							className="mt-2 min-h-11 w-full rounded-xl border border-[#7b8c81] bg-white px-3 py-2 text-base text-[#1f2925] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-sm"
						/>
					</div>
				)}
				<p id="new-apartment-owner-error" role="alert" className="mt-2 text-xs font-semibold leading-relaxed text-[#873d2d]">
					{errors.owner}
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
						{apartmentsText.addApartment}
					</button>
				</div>
			</form>
		</dialog>
	);
}
