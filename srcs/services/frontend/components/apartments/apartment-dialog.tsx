import { BadgeCheck, DoorOpen, Layers3, Pencil, Trash2, UserRound, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
	getApartmentStatus,
	type Apartment,
	type ApartmentOwner,
	type ApartmentStatus,
	type Floor,
} from "@/lib/apartments/building-apartments.mock";
import { useLanguage } from "@/lib/langs/language-provider";

export function ApartmentDialog({ apartment, floor, owners, currentUserId, canManage, onClose, onSave, onDelete }: { apartment: Apartment; floor: Floor; owners: ApartmentOwner[]; currentUserId: string; canManage: boolean; onClose: () => void; onSave: (apartment: Apartment) => void; onDelete: () => void }) {
	const { lang, t } = useLanguage();
	const apartmentsText = t.apartments;
	const modal = useRef<HTMLDialogElement>(null);
	const [mode, setMode] = useState<"details" | "edit" | "delete">("details");
	const [selectedStatus, setSelectedStatus] = useState<ApartmentStatus>(getApartmentStatus(apartment));
	const [error, setError] = useState("");
	const number = new Intl.NumberFormat(lang);
	const status = getApartmentStatus(apartment);
	const owner = owners.find((owner) => owner.id === apartment.ownerId);
	const ownerName = owner?.name || apartment.ownerName || apartmentsText.ownerUnknown;
	const isOwnApartment = apartment.ownerId === currentUserId;
	const floorLabel = floor.number === 0 ? apartmentsText.groundFloor : apartmentsText.floor.replace("{number}", number.format(floor.number));
	const StatusIcon = { registered: BadgeCheck, unregistered: UserRound, vacant: DoorOpen }[status];
	let dialogLabel = apartmentsText.details;
	if (mode === "edit")
		dialogLabel = apartmentsText.editApartment;
	else if (mode === "delete")
		dialogLabel = apartmentsText.deleteApartment;
	const inputClass = "mt-2 min-h-11 w-full rounded-xl border border-[#7b8c81] bg-white px-3 py-2 text-base text-[#1f2925] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-sm";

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
				if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
					previousFocus.focus();
					return;
				}
				document.getElementById("apartments-title")?.focus();
			});
		};
	}, []);

	function showDetails() {
		setMode("details");
		setSelectedStatus(getApartmentStatus(apartment));
		setError("");
		modal.current?.querySelector("button")?.focus();
	}

	function submitApartment(submission: FormEvent<HTMLFormElement>) {
		submission.preventDefault();
		if (!canManage)
			return;

		const form = submission.currentTarget;
		const formData = new FormData(form);
		const ownerId = String(formData.get("ownerId") ?? "");
		const ownerName = String(formData.get("ownerName") ?? "").trim();

		if (selectedStatus === "registered" && !owners.some((owner) => owner.id === ownerId)) {
			setError(apartmentsText.ownerInvalid);
			form.querySelector<HTMLSelectElement>("[name='ownerId']")?.focus();
			return;
		}

		if (selectedStatus === "unregistered" && !ownerName) {
			setError(apartmentsText.ownerRequired);
			form.querySelector<HTMLInputElement>("[name='ownerName']")?.focus();
			return;
		}

		onSave({
			...apartment,
			occupied: selectedStatus !== "vacant",
			ownerId: selectedStatus === "registered" ? ownerId : null,
			ownerName: selectedStatus === "unregistered" ? ownerName : undefined,
		});
	}

	return (
		<dialog
			ref={modal}
			role={mode === "delete" ? "alertdialog" : undefined}
			aria-labelledby="apartment-dialog-title"
			aria-describedby={mode === "delete" ? "delete-apartment-description" : undefined}
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			onClick={(event) => {
				if (event.target === event.currentTarget)
					onClose();
			}}
			className="m-auto max-h-[85dvh] w-11/12 max-w-lg overflow-y-auto rounded-2xl border border-[#dce5dd] bg-white p-0 text-[#1f2925] shadow-xl backdrop:bg-[#1f2925]/45"
		>
			<div className="p-5 sm:p-6">
				<div className="flex items-start justify-between gap-3">
					<div>
						<p className="text-xs font-semibold text-[#5b6961]">{dialogLabel}</p>
						<h2 id="apartment-dialog-title" className="mt-1 text-xl font-extrabold text-[#183d35]">
							<bdi>{apartmentsText.apartment.replace("{number}", apartment.number)}</bdi>
						</h2>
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

				{isOwnApartment && (
					<p className="mt-4 w-fit rounded-lg bg-[#dce5dd] px-3 py-1.5 text-xs font-bold text-[#183d35]">{apartmentsText.yourApartment}</p>
				)}

				{mode === "details" && (
					<>
						<dl className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-[#f7f8f4] p-4">
							<div>
								<dt className="flex items-center gap-2 text-xs font-semibold text-[#5b6961]">
									<Layers3 aria-hidden="true" className="size-4" />
									{apartmentsText.floorLabel}
								</dt>
								<dd className="mt-2 text-sm font-bold text-[#183d35]">{floorLabel}</dd>
							</div>
							<div>
								<dt className="flex items-center gap-2 text-xs font-semibold text-[#5b6961]">
									<StatusIcon aria-hidden="true" className="size-4" />
									{apartmentsText.status}
								</dt>
								<dd className="mt-2 text-sm font-bold text-[#183d35]">{apartmentsText.statuses[status]}</dd>
							</div>
						</dl>
						{status !== "vacant" && (
							<section aria-labelledby="apartment-owner-title" className="mt-5">
								<h3 id="apartment-owner-title" className="text-sm font-extrabold text-[#183d35]">
									{apartmentsText.owner}
								</h3>
								<div className="mt-3 flex items-center gap-3 rounded-xl border border-[#dce5dd] p-4">
									{owner?.photo ? (
										<Image
											src={owner.photo}
											alt={apartmentsText.ownerPhoto.replace("{name}", owner.name)}
											height={56}
											width={56}
											unoptimized
											className="size-14 shrink-0 rounded-full object-cover"
										/>
									) : (
										<span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-full bg-[#edf0ee] text-[#5b6961]">
											<UserRound className="size-6" />
										</span>
									)}
									<div className="min-w-0">
										<p dir="auto" className="text-sm font-bold wrap-anywhere">
											{ownerName}
										</p>
										{isOwnApartment && <p className="mt-1 text-xs font-semibold text-[#245f51]">{apartmentsText.you}</p>}
									</div>
								</div>
							</section>
						)}
						{canManage && (
							<div className="mt-5 flex flex-wrap justify-end gap-3 border-t border-[#dce5dd] pt-4">
								<button
									type="button"
									onClick={() => setMode("delete")}
									className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#873d2d] px-4 py-2 text-sm font-bold text-[#873d2d] hover:bg-[#fff3ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#873d2d]"
								>
									<Trash2 aria-hidden="true" className="size-4" />
									{apartmentsText.deleteApartment}
								</button>
								<button
									type="button"
									onClick={() => setMode("edit")}
									className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#183d35] px-4 py-2 text-sm font-bold text-white hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
								>
									<Pencil aria-hidden="true" className="size-4" />
									{apartmentsText.editApartment}
								</button>
							</div>
						)}
					</>
				)}

				{mode === "delete" && canManage && (
					<div className="mt-5">
						<p id="delete-apartment-description" className="text-sm leading-relaxed text-[#5b6961]">
							{apartmentsText.deleteApartmentPrompt.replace("{number}", apartment.number)}
						</p>
						<div className="mt-5 flex flex-wrap justify-end gap-3 border-t border-[#dce5dd] pt-4">
							<button
								autoFocus
								type="button"
								onClick={showDetails}
								className="min-h-11 cursor-pointer rounded-xl border border-[#7b8c81] px-4 py-2 text-sm font-bold text-[#183d35] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
							>
								{apartmentsText.cancel}
							</button>
							<button
								type="button"
								onClick={onDelete}
								className="min-h-11 cursor-pointer rounded-xl bg-[#873d2d] px-4 py-2 text-sm font-bold text-white hover:bg-[#6e3023] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#873d2d]"
							>
								{apartmentsText.deleteApartment}
							</button>
						</div>
					</div>
				)}

				{mode === "edit" && canManage && (
					<form onSubmit={submitApartment} className="mt-5 space-y-4" noValidate>
						<div>
							<label htmlFor="apartment-status" className="text-sm font-bold text-[#183d35]">
								{apartmentsText.status}
							</label>
							<select
								autoFocus
								id="apartment-status"
								value={selectedStatus}
								onChange={(event) => {
									const status = event.target.value;
									if (status !== "vacant" && status !== "registered" && status !== "unregistered")
										return;
									setSelectedStatus(status);
									setError("");
								}}
								className={inputClass}
							>
								<option value="vacant">{apartmentsText.statuses.vacant}</option>
								<option value="unregistered">{apartmentsText.statuses.unregistered}</option>
								<option value="registered">{apartmentsText.statuses.registered}</option>
							</select>
						</div>
						{selectedStatus === "vacant" && <p className="text-xs leading-relaxed text-[#5b6961]">{apartmentsText.vacantHint}</p>}
						{selectedStatus === "registered" && (
							<div>
								<label htmlFor="apartment-owner" className="text-sm font-bold text-[#183d35]">
									{apartmentsText.registeredOwner}
								</label>
								<select
									id="apartment-owner"
									name="ownerId"
									required
									defaultValue={apartment.ownerId ?? ""}
									onChange={() => setError("")}
									aria-invalid={error ? true : undefined}
									aria-describedby="apartment-owner-error"
									className={inputClass}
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
							<div>
								<label htmlFor="apartment-owner-name" className="text-sm font-bold text-[#183d35]">
									{apartmentsText.ownerName}
								</label>
								<input
									id="apartment-owner-name"
									name="ownerName"
									required
									defaultValue={apartment.ownerName ?? ""}
									dir="auto"
									maxLength={120}
									onChange={() => setError("")}
									aria-invalid={error ? true : undefined}
									aria-describedby="apartment-owner-error"
									className={inputClass}
								/>
							</div>
						)}

						<p id="apartment-owner-error" role="alert" className="text-xs font-semibold leading-relaxed text-[#873d2d]">
							{error}
						</p>
						<div className="flex flex-wrap justify-end gap-3 border-t border-[#dce5dd] pt-4">
							<button
								type="button"
								onClick={showDetails}
								className="min-h-11 cursor-pointer rounded-xl border border-[#7b8c81] px-4 py-2 text-sm font-bold text-[#183d35] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
							>
								{apartmentsText.cancel}
							</button>
							<button
								type="submit"
								className="min-h-11 cursor-pointer rounded-xl bg-[#183d35] px-4 py-2 text-sm font-bold text-white hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
							>
								{apartmentsText.saveApartment}
							</button>
						</div>
					</form>
				)}
			</div>
		</dialog>
	);
}
