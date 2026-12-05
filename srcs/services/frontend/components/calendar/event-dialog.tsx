import { CalendarDays, Clock3, Pencil, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { calendarTimeZone, type BuildingEvent } from "@/lib/calendar/building-calendar.mock";
import { useLanguage } from "@/lib/langs/language-provider";

export function EventDialog({ event, canManage, today, onClose, onSave, onDelete, }: { event: BuildingEvent | null; canManage: boolean; today: string; onClose: () => void; onSave: (event: BuildingEvent) => void; onDelete: (id: string) => void; }) {
	const { lang, t } = useLanguage();
	const copy = t.calendar;
	const modal = useRef<HTMLDialogElement>(null);
	const start = event ? Temporal.ZonedDateTime.from(event.start).withTimeZone(calendarTimeZone) : null;
	const end = event ? Temporal.ZonedDateTime.from(event.end).withTimeZone(calendarTimeZone) : null;
	const [editing, setEditing] = useState(!event);
	const [confirmDelete, setConfirmDelete] = useState(false);
	const [errors, setErrors] = useState<{ title?: string; date?: string; time?: string }>({});
	const inputClass = "mt-2 min-h-11 w-full rounded-xl border border-[#7b8c81] bg-white px-3 py-2 text-base text-[#1f2925] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-sm";

	useEffect(() => {
		const element = modal.current;
		const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		if (!element) return;
		element.showModal();
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			element.close();
			document.body.style.overflow = previousOverflow;
			requestAnimationFrame(() => {
				if (trigger?.isConnected) trigger.focus();
				else (document.getElementById("calendar-add-event") ?? document.getElementById("calendar-title"))?.focus();
			});
		};
	}, []);

	function submitEvent(submission: FormEvent<HTMLFormElement>) {
		submission.preventDefault();
		if (!canManage) return;
		const data = new FormData(submission.currentTarget);
		const title = String(data.get("title") ?? "").trim();
		const description = String(data.get("description") ?? "").trim();
		const type = data.get("type");
		const date = String(data.get("date") ?? "");
		const startTime = String(data.get("startTime") ?? "");
		const endTime = String(data.get("endTime") ?? "");
		if (type !== "meeting" && type !== "maintenance" && type !== "announcement") return;
		const nextErrors: typeof errors = {};
		if (!title) nextErrors.title = copy.titleRequired;
		try {
			Temporal.PlainDate.from(date);
		} catch {
			nextErrors.date = copy.dateInvalid;
		}
		let eventStart: Temporal.ZonedDateTime | undefined;
		let eventEnd: Temporal.ZonedDateTime | undefined;
		if (!nextErrors.date) {
			try {
				eventStart = Temporal.PlainDateTime.from(`${date}T${startTime}`).toZonedDateTime(calendarTimeZone, { disambiguation: "reject" });
				eventEnd = Temporal.PlainDateTime.from(`${date}T${endTime}`).toZonedDateTime(calendarTimeZone, { disambiguation: "reject" });
				if (Temporal.ZonedDateTime.compare(eventEnd, eventStart) <= 0) nextErrors.time = copy.endAfterStart;
			} catch {
				nextErrors.time = copy.timeInvalid;
			}
		}
		setErrors(nextErrors);
		if (Object.keys(nextErrors).length > 0) {
			const field = nextErrors.title ? "title" : nextErrors.date ? "date" : "endTime";
			const input = submission.currentTarget.elements.namedItem(field);
			if (input instanceof HTMLElement) input.focus();
			return;
		}
		if (!eventStart || !eventEnd) return;
		onSave({
			id: event?.id ?? crypto.randomUUID(),
			title,
			description,
			type,
			start: eventStart.toString(),
			end: eventEnd.toString(),
		});
	}

	return (
		<dialog
			ref={modal}
			aria-labelledby="calendar-dialog-title"
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			onClick={(event) => {
				if (event.target === event.currentTarget) onClose();
			}}
			className="m-auto max-h-[85dvh] w-11/12 max-w-lg overflow-y-auto rounded-2xl border border-[#dce5dd] bg-white p-0 text-[#1f2925] shadow-xl backdrop:bg-[#1f2925]/45"
		>
			<div className="p-5 sm:p-6">
				<div className="mb-5 flex items-center justify-between gap-3">
					<h2 id="calendar-dialog-title" className="text-lg font-extrabold text-[#183d35]">
						{confirmDelete ? copy.deleteTitle : editing ? (event ? copy.editEvent : copy.addEvent) : copy.eventDetails}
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

				{confirmDelete && event ? (
					<div>
						<p className="text-sm leading-relaxed text-[#5b6961]">{copy.deleteHint}</p>
						<p dir="auto" className="mt-3 font-bold wrap-anywhere">
							{event.title}
						</p>
						<div className="mt-6 flex flex-wrap justify-end gap-3">
							<button
								autoFocus
								type="button"
								onClick={() => setConfirmDelete(false)}
								className="min-h-11 cursor-pointer rounded-xl border border-[#7b8c81] px-4 py-2 text-sm font-bold text-[#183d35] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
							>
								{copy.cancel}
							</button>
							<button
								type="button"
								onClick={() => onDelete(event.id)}
								className="min-h-11 cursor-pointer rounded-xl bg-[#873d2d] px-4 py-2 text-sm font-bold text-white hover:bg-[#703325] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#873d2d]"
							>
								{copy.deleteEvent}
							</button>
						</div>
					</div>
				) : editing && canManage ? (
					<form onSubmit={submitEvent} noValidate className="space-y-4">
						<div>
							<label htmlFor="event-title" className="text-sm font-bold text-[#183d35]">
								{copy.eventTitle}
							</label>
							<input
								autoFocus
								id="event-title"
								name="title"
								defaultValue={event?.title ?? ""}
								maxLength={120}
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
								{copy.saveEvent}
							</button>
						</div>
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
									onClick={() => setConfirmDelete(true)}
									className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#d9bdb3] px-4 py-2 text-sm font-bold text-[#873d2d] hover:bg-[#f7eee8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#873d2d]"
								>
									<Trash2 aria-hidden="true" className="size-4" />
									{copy.deleteEvent}
								</button>
								<button
									type="button"
									onClick={() => setEditing(true)}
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
