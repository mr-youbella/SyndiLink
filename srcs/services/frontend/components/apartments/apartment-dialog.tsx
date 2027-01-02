import { ApartmentAssignmentFields } from "./apartment-assignment-fields";
import { BadgeCheck, DoorOpen, Layers3, Pencil, Trash2, UserRound, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { getApartmentStatus, type Apartment, type Floor, type ApartmentMember, type ApartmentAssignment } from "@/lib/apartments/building-apartments";
import { useLanguage } from "@/lib/langs/language-provider";

export function ApartmentDialog({ apartment, floor, availableMembers, currentUserId, canManage, onClose, onSave, onDelete, }: { apartment: Apartment; floor: Floor; availableMembers: ApartmentMember[]; currentUserId: string; canManage: boolean; onClose: () => void; onSave: (number: string, floorNumber: number, assignment: ApartmentAssignment) => Promise<void>; onDelete: () => Promise<void>; }) {
	const { lang, t } = useLanguage();
	const apartmentsText = t.apartments;
	const modal = useRef<HTMLDialogElement>(null);
	const [mode, setMode] = useState<"details" | "edit" | "delete">("details");
	const [isSaving, setIsSaving] = useState(false);
	const [error, setError] = useState("");
	const number = new Intl.NumberFormat(lang);
	const status = getApartmentStatus(apartment);
	const isOwnApartment = apartment.members.some((member) => member.id === currentUserId);
	const statusLabels = apartmentsText.statuses;
	const floorLabel = floor.number === 0 ? apartmentsText.groundFloor : apartmentsText.floor.replace("{number}", number.format(floor.number));
	const StatusIcon = { registered: BadgeCheck, unregistered: UserRound, vacant: DoorOpen }[status];
	let dialogLabel = apartmentsText.details;
	if (mode === "edit")
		dialogLabel = apartmentsText.editApartment;
	else if (mode === "delete") dialogLabel = apartmentsText.deleteApartment;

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
		setError("");
		modal.current?.querySelector("button")?.focus();
	}

	async function submitApartment(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!canManage || isSaving)
			return;
		const form = new FormData(event.currentTarget);
		const number = String(form.get("number") ?? "").trim();
		const floorNumber = Number(form.get("floorNumber"));
		if (!number || !Number.isInteger(floorNumber) || floorNumber < 0) {
			setError(!number ? apartmentsText.apartmentNumberRequired : apartmentsText.floorNumberInvalid);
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
			await onSave(number, floorNumber, assignment);
		} catch (error) {
			setError(error instanceof Error ? error.message : apartmentsText.saveError);
		} finally {
			setIsSaving(false);
		}
	}

	async function deleteApartment() {
		if (!canManage || isSaving)
			return;
		setIsSaving(true);
		setError("");
		try {
			await onDelete();
		} catch (error) {
			setError(error instanceof Error ? error.message : apartmentsText.saveError);
		} finally {
			setIsSaving(false);
		}
	}

	return (
		<dialog
			ref={modal}
			role={mode === "delete" ? "alertdialog" : undefined}
			aria-labelledby="apartment-dialog-title"
			aria-describedby={mode === "delete" ? "delete-apartment-description" : undefined}
			onCancel={(event) => {
				event.preventDefault();
				if (!isSaving)
					onClose();
			}}
			onClick={(event) => {
				if (event.target === event.currentTarget && !isSaving)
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
						onClick={() => {
							if (!isSaving)
								onClose();
						}}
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
								<dd className="mt-2 text-sm font-bold text-[#183d35]">{statusLabels[status]}</dd>
							</div>
						</dl>
						{apartment.externalName &&
							<section className="mt-5">
								<h3 className="text-sm font-bold text-[#183d35]">{apartmentsText.externalName}</h3>
								<p className="mt-2 text-sm text-[#1f2925]">
									<bdi>{apartment.externalName}</bdi>
								</p>
							</section>
						}
						{apartment.members.length > 0 && (
							<section className="mt-5" aria-labelledby="apartment-members-title">
								<h3 id="apartment-members-title" className="text-sm font-extrabold text-[#183d35]">
									{apartmentsText.assignedMembers}
								</h3>
								{apartment.members.length === 0 ? (
									<p className="mt-3 text-sm text-[#5b6961]">{apartmentsText.noAssignedMembers}</p>
								) : (
									<ul className="mt-3 space-y-3">
										{apartment.members.map((member) => (
											<li key={member.id} className="flex items-center gap-3 rounded-xl border border-[#dce5dd] p-4">
												{member.photo ? (
													<Image
														src={member.photo}
														alt=""
														width={56}
														height={56}
														unoptimized
														className="size-14 shrink-0 rounded-full object-cover"
													/>
												) : (
													<span
														aria-hidden="true"
														className="grid size-14 shrink-0 place-items-center rounded-full bg-[#edf0ee] text-[#5b6961]"
													>
														<UserRound className="size-6" />
													</span>
												)}
												<div className="min-w-0">
													<p className="text-sm font-bold wrap-anywhere">
														<bdi>{member.id.split('-')[0] || apartmentsText.memberUnknown}</bdi>
													</p>
													{member.id === currentUserId && (
														<p className="mt-1 text-xs font-semibold text-[#245f51]">{apartmentsText.you}</p>
													)}
												</div>
											</li>
										))}
									</ul>
								)}
							</section>
						)}

						{canManage && (
							<div className="mt-5 flex flex-wrap justify-end gap-3 border-t border-[#dce5dd] pt-4">
								<button
									type="button"
									disabled={isSaving}
									onClick={() => setMode("delete")}
									className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#873d2d] px-4 py-2 text-sm font-bold text-[#873d2d] hover:bg-[#fff3ef] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#873d2d]"
								>
									<Trash2 aria-hidden="true" className="size-4" />
									{apartmentsText.deleteApartment}
								</button>
								<button
									type="button"
									disabled={isSaving}
									onClick={() => setMode("edit")}
									className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#183d35] px-4 py-2 text-sm font-bold text-white hover:bg-[#245f51] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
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
								onClick={deleteApartment}
								disabled={isSaving}
								className="min-h-11 cursor-pointer rounded-xl bg-[#873d2d] px-4 py-2 text-sm font-bold text-white hover:bg-[#6e3023] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#873d2d]"
							>
								{apartmentsText.deleteApartment}
							</button>
						</div>
					</div>
				)}

				{mode === "edit" && canManage && (
					<form onSubmit={submitApartment} aria-busy={isSaving} className="mt-5 space-y-4">
						<fieldset disabled={isSaving} className="space-y-4">
							<div>
								<label htmlFor="edit-apartment-number" className="text-sm font-bold text-[#183d35]">
									{apartmentsText.apartmentNumber}
								</label>
								<input
									autoFocus
									id="edit-apartment-number"
									name="number"
									type="text"
									defaultValue={apartment.number}
									required
									maxLength={50}
									dir="auto"
									className="mt-2 min-h-11 w-full rounded-xl border border-[#7b8c81] bg-white px-3 py-2 text-base text-[#1f2925] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-sm"
								/>
							</div>
							<div>
								<label htmlFor="edit-floor-number" className="text-sm font-bold text-[#183d35]">
									{apartmentsText.floorNumber}
								</label>
								<input
									id="edit-floor-number"
									name="floorNumber"
									type="number"
									defaultValue={floor.number}
									required
									min={0}
									max={2147483647}
									step={1}
									className="mt-2 min-h-11 w-full rounded-xl border border-[#7b8c81] bg-white px-3 py-2 text-base text-[#1f2925] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-sm"
								/>
							</div>
							<ApartmentAssignmentFields members={availableMembers} selectedMembers={apartment.members} externalName={apartment.externalName} initialStatus={status} />
							<div className="flex justify-end gap-3 border-t border-[#dce5dd] pt-4">
								<button
									type="button"
									onClick={showDetails}
									className="min-h-11 rounded-xl border border-[#7b8c81] px-4 py-2 focus-visible:outline-2 focus-visible:outline-[#245f51]"
								>
									{apartmentsText.cancel}
								</button>
								<button
									type="submit"
									className="min-h-11 cursor-pointer rounded-xl bg-[#183d35] px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
								>
									{isSaving ? t.calendar.saving : apartmentsText.saveApartment}
								</button>
							</div>
						</fieldset>
					</form>
				)}
				<p role="alert" className="mt-3 text-sm text-[#873d2d]">
					{error}
				</p>
			</div>
		</dialog>
	);
}
