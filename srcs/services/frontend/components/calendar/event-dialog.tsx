import { CalendarDays, Clock3, Pencil, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { calendarTimeZone, type BuildingEvent, type BuildingEventDraft } from "@/lib/calendar/building-calendar";
import { useLanguage } from "@/lib/langs/language-provider";

export function EventDialog({ event, canManage, isPending, requestError, today, onClose, onSave, onDelete }: { event: BuildingEvent | null; canManage: boolean; isPending: boolean; requestError: string; today: string; onClose: () => void; onSave: (event: BuildingEventDraft) => void; onDelete: (id: string) => void }) {
	const { lang, t } = useLanguage();
	const copy = t.calendar;
	const modal = useRef<HTMLDialogElement>(null);
	const start = event ? Temporal.ZonedDateTime.from(event.start).withTimeZone(calendarTimeZone) : null;
	const end = event ? Temporal.ZonedDateTime.from(event.end).withTimeZone(calendarTimeZone) : null;
	const [mode, setMode] = useState<"details" | "edit" | "delete">(event ? "details" : "edit");
	const [errors, setErrors] = useState<{ title?: string; date?: string; time?: string }>({});
	const inputClass = "mt-2 min-h-11 w-full rounded-xl border border-[#7b8c81] bg-white px-3 py-2 text-base text-[#1f2925] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-sm";
	let dialogTitle = copy.eventDetails;

	if (mode === "delete")
		dialogTitle = copy.deleteTitle;
	else if (mode === "edit")
		dialogTitle = event ? copy.editEvent : copy.addEvent;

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

			if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
				previousFocus.focus();
				return;
			}

			const addEventButton = document.getElementById("calendar-add-event");
			if (addEventButton) {
				addEventButton.focus();
				return;
			}

			document.getElementById("calendar-title")?.focus();
		};
	}, []);

	function showValidationError(form: HTMLFormElement, field: "title" | "date" | "time", message: string) {
		setErrors({ [field]: message });

		const inputName = field === "time" ? "endTime" : field;
		const input = form.elements.namedItem(inputName);
		if (input instanceof HTMLElement)
			input.focus();
	}

	function submitEvent(submission: SubmitEvent<HTMLFormElement>) {
		submission.preventDefault();
		if (!canManage || isPending)
			return;

		const form = submission.currentTarget;
		const formData = new FormData(form);
		const title = String(formData.get("title") ?? "").trim();
		const description = String(formData.get("description") ?? "").trim();
		const type = formData.get("type");
		const date = String(formData.get("date") ?? "");
		const startTime = String(formData.get("startTime") ?? "");
		const endTime = String(formData.get("endTime") ?? "");

		if (type !== "meeting" && type !== "maintenance" && type !== "announcement")
			return;

		if (!title) {
			showValidationError(form, "title", copy.titleRequired);
			return;
		}

		try {
			Temporal.PlainDate.from(date);
		} catch {
			showValidationError(form, "date", copy.dateInvalid);
			return;
		}

		let eventStart: Temporal.ZonedDateTime;
		let eventEnd: Temporal.ZonedDateTime;
		try {
			eventStart = Temporal.PlainDateTime.from(`${date}T${startTime}`).toZonedDateTime(calendarTimeZone, { disambiguation: "reject" });
			eventEnd = Temporal.PlainDateTime.from(`${date}T${endTime}`).toZonedDateTime(calendarTimeZone, { disambiguation: "reject" });
		} catch {
			showValidationError(form, "time", copy.timeInvalid);
			return;
		}

		if (Temporal.ZonedDateTime.compare(eventEnd, eventStart) <= 0) {
			showValidationError(form, "time", copy.endAfterStart);
			return;
		}

		onSave({
			title,
			description,
			type,
			start: eventStart.toString(),
			end: eventEnd.toString(),
		});
	}

	function cancelDelete() {
		setMode("details");
		const closeButton = modal.current?.querySelector("button");
		closeButton?.focus();
	}

	function deleteEvent() {
		if (!canManage || !event || isPending)
			return;

		onDelete(event.id);
	}

	return (
		<dialog
			ref={modal}
			aria-labelledby="calendar-dialog-title"
			aria-busy={isPending}
			onCancel={(event) => {
				event.preventDefault();
				if (!isPending)
					onClose();
			}}
			onClick={(event) => {
				if (event.target === event.currentTarget && !isPending)
					onClose();
			}}
			className="m-auto max-h-[85dvh] w-11/12 max-w-lg overflow-y-auto rounded-2xl border border-[#dce5dd] bg-white p-0 text-[#1f2925] shadow-xl backdrop:bg-[#1f2925]/45"
		>
			<div className="p-5 sm:p-6">
				<div className="mb-5 flex items-center justify-between gap-3">
					<h2 id="calendar-dialog-title" className="text-lg font-extrabold text-[#183d35]">
						{dialogTitle}
					</h2>
					<button
						type="button"
						disabled={isPending}
						onClick={onClose}
						aria-label={t.close}
						className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-[#183d35] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
					>
						<X aria-hidden="true" className="size-5" />
					</button>
				</div>
				<p role="alert" className={requestError ? "mb-4 text-sm font-semibold text-[#873d2d]" : "sr-only"}>{requestError}</p>

				{mode === "delete" && event ? (
					<div>
						<p className="text-sm leading-relaxed text-[#5b6961]">{copy.deleteHint}</p>
						<p dir="auto" className="mt-3 font-bold wrap-anywhere">
							{event.title}
						</p>
						<div className="mt-6 flex flex-wrap justify-end gap-3">
							<button
								autoFocus
								type="button"
								onClick={cancelDelete}
								disabled={isPending}
								className="min-h-11 cursor-pointer rounded-xl border border-[#7b8c81] px-4 py-2 text-sm font-bold text-[#183d35] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
							>
								{copy.cancel}
							</button>
							<button
								type="button"
								onClick={deleteEvent}
								disabled={isPending}
								className="min-h-11 cursor-pointer rounded-xl bg-[#873d2d] px-4 py-2 text-sm font-bold text-white hover:bg-[#703325] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#873d2d]"
							>
								{isPending ? copy.deleting : copy.deleteEvent}
							</button>
						</div>
					</div>
				) : mode === "edit" && canManage ? (
					<form onSubmit={submitEvent} noValidate className="space-y-4">
						<fieldset disabled={isPending} className="min-w-0 space-y-4">
							<div>
								<label htmlFor="event-title" className="text-sm font-bold text-[#183d35]">
									{copy.eventTitle}
								</label>
								<input
									autoFocus
									id="event-title"
									name="title"
									defaultValue={event?.title ?? ""}
									maxLength={150}
									required
									aria-invalid={errors.title ? true : undefined}
									aria-describedby={errors.title ? "event-title-error" : undefined}
									className={inputClass}
								/>
								{errors.title && (
									<p id="event-title-error" role="alert" className="mt-2 text-xs font-semibold text-[#873d2d]">
										{errors.title}
									</p>
								)}
							</div>
							<div>
								<label htmlFor="event-description" className="text-sm font-bold text-[#183d35]">
									{copy.description}
								</label>
								<textarea
									id="event-description"
									name="description"
									rows={3}
									defaultValue={event?.description ?? ""}
									maxLength={2000}
									className={`${inputClass} resize-y`}
								/>
							</div>
							<div>
								<label htmlFor="event-type" className="text-sm font-bold text-[#183d35]">
									{copy.eventType}
								</label>
								<select
									id="event-type"
									name="type"
									defaultValue={event?.type ?? "meeting"}
									className={inputClass}
								>
									<option value="meeting">{copy.types.meeting}</option>
									<option value="maintenance">{copy.types.maintenance}</option>
									<option value="announcement">{copy.types.announcement}</option>
								</select>
							</div>
							<div>
								<label htmlFor="event-date" className="text-sm font-bold text-[#183d35]">
									{copy.date}
								</label>
								<input
									id="event-date"
									name="date"
									type="date"
									defaultValue={start?.toPlainDate().toString() ?? today}
									required
									aria-invalid={errors.date ? true : undefined}
									aria-describedby={errors.date ? "event-date-error" : undefined}
									className={`${inputClass} min-w-0`}
								/>
								{errors.date && (
									<p id="event-date-error" role="alert" className="mt-2 text-xs font-semibold text-[#873d2d]">
										{errors.date}
									</p>
								)}
							</div>
							<div className="grid grid-cols-2 gap-3">
								<div>
									<label htmlFor="event-start" className="text-sm font-bold text-[#183d35]">
										{copy.startTime}
									</label>
									<input
										id="event-start"
										name="startTime"
										type="time"
										defaultValue={start?.toPlainTime().toString({ smallestUnit: "minute" }) ?? "09:00"}
										required
										aria-invalid={errors.time ? true : undefined}
										aria-describedby={errors.time ? "event-time-error" : undefined}
										className={`${inputClass} min-w-0`}
									/>
								</div>
								<div>
									<label htmlFor="event-end" className="text-sm font-bold text-[#183d35]">
										{copy.endTime}
									</label>
									<input
										id="event-end"
										name="endTime"
										type="time"
										defaultValue={end?.toPlainTime().toString({ smallestUnit: "minute" }) ?? "10:00"}
										required
										aria-invalid={errors.time ? true : undefined}
										aria-describedby={errors.time ? "event-time-error" : undefined}
										className={`${inputClass} min-w-0`}
									/>
								</div>
							</div>
							{errors.time && (
								<p id="event-time-error" role="alert" className="text-xs font-semibold text-[#873d2d]">
									{errors.time}
								</p>
							)}
							<p className="flex items-center gap-1.5 text-xs text-[#5b6961]">
								<Clock3 aria-hidden="true" className="size-3.5" />
								{copy.timeZone}
							</p>
							<div className="flex flex-wrap justify-end gap-3 border-t border-[#dce5dd] pt-4">
								<button
									type="button"
									onClick={onClose}
									className="min-h-11 cursor-pointer rounded-xl border border-[#7b8c81] px-4 py-2 text-sm font-bold text-[#183d35] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
								>
									{copy.cancel}
								</button>
								<button
									type="submit"
									className="min-h-11 cursor-pointer rounded-xl bg-[#183d35] px-4 py-2 text-sm font-bold text-white hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
								>
									{isPending ? copy.saving : copy.saveEvent}
								</button>
							</div>
						</fieldset>
					</form>
				) : event && start && end ? (
					<div>
						<span className="rounded-lg bg-[#dce5dd] px-3 py-1.5 text-xs font-bold text-[#183d35]">{copy.types[event.type]}</span>
						<h3 dir="auto" className="mt-5 text-xl font-extrabold leading-relaxed text-[#183d35] wrap-anywhere">
							{event.title}
						</h3>
						<p dir="auto" className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#5b6961] wrap-anywhere">
							{event.description || copy.noDescription}
						</p>
						<dl className="mt-5 space-y-4 rounded-xl bg-[#f7f8f4] p-4">
							<div>
								<dt className="flex items-center gap-2 text-xs font-semibold text-[#5b6961]">
									<CalendarDays aria-hidden="true" className="size-4" />
									{copy.date}
								</dt>
								<dd className="mt-1.5 text-sm font-bold text-[#183d35]">
									{start.toPlainDate().toLocaleString(lang, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
								</dd>
							</div>
							<div>
								<dt className="flex items-center gap-2 text-xs font-semibold text-[#5b6961]">
									<Clock3 aria-hidden="true" className="size-4" />
									{copy.time}
								</dt>
								<dd className="mt-1.5 text-sm font-bold text-[#183d35]">
									<bdi>
										{start.toPlainTime().toString({ smallestUnit: "minute" })} - {end.toPlainTime().toString({ smallestUnit: "minute" })}
									</bdi>
								</dd>
								<dd className="mt-1 text-xs text-[#5b6961]">{copy.timeZone}</dd>
							</div>
						</dl>
						{canManage && (
							<div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-[#dce5dd] pt-4">
								<button
									type="button"
									onClick={() => setMode("delete")}
									className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#d9bdb3] px-4 py-2 text-sm font-bold text-[#873d2d] hover:bg-[#f7eee8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#873d2d]"
								>
									<Trash2 aria-hidden="true" className="size-4" />
									{copy.deleteEvent}
								</button>
								<button
									type="button"
									onClick={() => setMode("edit")}
									className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#183d35] px-4 py-2 text-sm font-bold text-white hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
								>
									<Pencil aria-hidden="true" className="size-4" />
									{copy.editEvent}
								</button>
							</div>
						)}
					</div>
				) : null}
			</div>
		</dialog>
	);
}
