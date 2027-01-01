"use client";

import "temporal-polyfill/global";
import "@schedule-x/theme-default/dist/index.css";
import { createViewDay, createViewMonthAgenda, createViewMonthGrid, createViewWeek, createViewWeekAgenda } from "@schedule-x/calendar";
import { createEventsServicePlugin } from "@schedule-x/events-service";
import { ScheduleXCalendar, useNextCalendarApp } from "@schedule-x/react";
import { CalendarDays, ChevronRight, Clock3, Megaphone, Plus, Users, Wrench } from "lucide-react";
import { useEffect, useState } from "react";
import { developmentUserId } from "@/lib/buildings/buildings";
import { calendarTimeZone, type BuildingEvent, type BuildingEventDraft } from "@/lib/calendar/building-calendar";
import { useLanguage } from "@/lib/langs/language-provider";
import type { BuildingMembership } from "@/lib/workspace/mock-memberships";
import { EventDialog } from "./event-dialog";
import "./building-calendar.css";

const eventStyles = {
	meeting: "border-[#c4d4c9] bg-[#e8efe7] text-[#183d35]",
	maintenance: "border-[#e0c9bb] bg-[#f7eee8] text-[#794b37]",
	announcement: "border-[#cbd8db] bg-[#edf2f3] text-[#355761]",
};
const eventIcons = { meeting: Users, maintenance: Wrench, announcement: Megaphone };
const eventTypes = ["meeting", "maintenance", "announcement"] as const;

async function fetchBuildingEvents(buildingId: string, signal?: AbortSignal): Promise<BuildingEvent[]> {
	const response = await fetch(`/api/calendar/${buildingId}/events`, { headers: { "x-user-id": developmentUserId }, cache: "no-store", signal });

	if (!response.ok)
		throw new Error("Calendar events could not be loaded.");

	const rows: { id: string; title: string; description: string | null; type: BuildingEvent["type"]; start_at: string; end_at: string }[] = await response.json();
	return rows.map((event) => ({
		id: event.id,
		title: event.title,
		description: event.description ?? "",
		type: event.type,
		start: Temporal.Instant.from(event.start_at).toZonedDateTimeISO(calendarTimeZone).toString(),
		end: Temporal.Instant.from(event.end_at).toZonedDateTimeISO(calendarTimeZone).toString()
	}));
}

function toCalendarEvent(event: BuildingEvent, typeLabel: string) {
	return {
		id: event.id,
		title: `${typeLabel} · ${event.title}`,
		description: event.description,
		start: Temporal.ZonedDateTime.from(event.start),
		end: Temporal.ZonedDateTime.from(event.end),
		calendarId: event.type,
	};
}

export function BuildingCalendar({ membership, today, asOf }: { membership: BuildingMembership; today: string; asOf: string }) {
	const { lang, t } = useLanguage();
	const calendarText = t.calendar;
	const canManage = membership.role === "owner" || membership.role === "syndic";
	const [currentTime, setCurrentTime] = useState(asOf);
	const [events, setEvents] = useState<BuildingEvent[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [loadError, setLoadError] = useState("");
	const [isPending, setIsPending] = useState(false);
	const [requestError, setRequestError] = useState("");
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
	const [announcement, setAnnouncement] = useState({ id: 0, text: "" });
	const [eventsService] = useState(() => createEventsServicePlugin());
	const selectedEvent = events.find((event) => event.id === selectedEventId) ?? null;
	const upcomingEvents = events.filter((event) => Temporal.Instant.compare(event.end, currentTime) > 0);
	upcomingEvents.sort((first, second) => Temporal.ZonedDateTime.compare(first.start, second.start));
	const locales = { en: "en-US", fr: "fr-FR", ar: "ar-EG" };

	const calendar = useNextCalendarApp({
		views: [createViewMonthGrid(), createViewMonthAgenda(), createViewWeek(), createViewWeekAgenda(), createViewDay()],
		defaultView: "month-grid",
		selectedDate: Temporal.PlainDate.from(today),
		locale: locales[lang],
		timezone: calendarTimeZone,
		firstDayOfWeek: 1,
		isDark: false,
		skipAnimations: false,
		weekOptions: { gridHeight: 900 },
		monthGridOptions: { nEventsPerDay: 3 },
		calendars: {
			meeting: {
				colorName: "meeting",
				label: calendarText.types.meeting,
				lightColors: { main: "#245f51", container: "#e8efe7", onContainer: "#183d35" },
			},
			maintenance: {
				colorName: "maintenance",
				label: calendarText.types.maintenance,
				lightColors: { main: "#9c624a", container: "#f7eee8", onContainer: "#794b37" },
			},
			announcement: {
				colorName: "announcement",
				lightColors: { main: "#355761", container: "#edf2f3", onContainer: "#355761" },
				label: calendarText.types.announcement,
			},
		},
		events: [],
		plugins: [eventsService],
		callbacks: { onEventClick: (event) => openEventDialog(String(event.id)) },
	});

	useEffect(() => {
		const interval = window.setInterval(() => setCurrentTime(new Date().toISOString()), 60_000);
		return () => window.clearInterval(interval);
	}, []);

	useEffect(() => {
		const controller = new AbortController();
		fetchBuildingEvents(membership.building.uuid, controller.signal)
			.then(setEvents)
			.catch(() => {
				if (!controller.signal.aborted)
					setLoadError(calendarText.loadError);
			})
			.finally(() => {
				if (!controller.signal.aborted)
					setIsLoading(false);
			});

		return () => controller.abort();
	}, [membership.building.uuid, calendarText.loadError]);

	useEffect(() => {
		if (!calendar)
			return;

		eventsService.set(events.map((event) => toCalendarEvent(event, calendarText.types[event.type])));
	}, [events, eventsService, calendar, calendarText.types]);

	function openEventDialog(id: string | null) {
		setRequestError("");
		setSelectedEventId(id);
		setIsDialogOpen(true);
	}

	async function refreshEvents() {
		try {
			setEvents(await fetchBuildingEvents(membership.building.uuid));
			setLoadError("");
		} catch {
			setLoadError(calendarText.loadError);
		} finally {
			setIsLoading(false);
		}
	}

	function retryLoadingEvents() {
		setIsLoading(true);
		setLoadError("");
		void refreshEvents();
	}

	async function saveEvent(event: BuildingEventDraft) {
		if (!canManage || isPending)
			return;

		const isExistingEvent = selectedEventId !== null;
		const path = `/api/calendar/${membership.building.uuid}/events${isExistingEvent ? `/${selectedEventId}` : ""}`;
		setIsPending(true);
		setRequestError("");

		try {
			const response = await fetch(path, {
				method: isExistingEvent ? "PATCH" : "POST",
				headers: { "Content-Type": "application/json", "x-user-id": developmentUserId },
				body: JSON.stringify({ title: event.title, description: event.description, type: event.type, start_at: Temporal.ZonedDateTime.from(event.start).toInstant().toString(), end_at: Temporal.ZonedDateTime.from(event.end).toInstant().toString() }),
			});

			if (!response.ok) {
				setRequestError(calendarText.saveError);
				return;
			}

			await refreshEvents();
			setIsDialogOpen(false);
			setAnnouncement((current) => ({ id: current.id + 1, text: isExistingEvent ? calendarText.eventUpdated : calendarText.eventAdded }));
		} catch {
			setRequestError(calendarText.saveError);
		} finally {
			setIsPending(false);
		}
	}

	async function deleteEvent(id: string) {
		if (!canManage || isPending)
			return;

		setIsPending(true);
		setRequestError("");

		try {
			const response = await fetch(`/api/calendar/${membership.building.uuid}/events/${id}`, { method: "DELETE", headers: { "x-user-id": developmentUserId } });

			if (!response.ok) {
				setRequestError(calendarText.deleteError);
				return;
			}

			await refreshEvents();
			setIsDialogOpen(false);
			setAnnouncement((current) => ({ id: current.id + 1, text: calendarText.eventDeleted }));
		} catch {
			setRequestError(calendarText.deleteError);
		} finally {
			setIsPending(false);
		}
	}

	return (
		<section aria-labelledby="calendar-title" className="mx-auto min-w-0 max-w-7xl space-y-6">
			<div className="flex flex-wrap items-start justify-between gap-4">
				<div>
					<h2
						id="calendar-title"
						tabIndex={-1}
						className="rounded text-2xl font-extrabold leading-snug text-[#183d35] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#245f51] sm:text-3xl"
					>
						{calendarText.title}
					</h2>
					<p className="mt-2 text-sm leading-relaxed text-[#5b6961]">{calendarText.intro}</p>
					<p className="mt-3 flex items-center gap-1.5 text-xs text-[#5b6961]">
						<Clock3 aria-hidden="true" className="size-3.5" />
						{calendarText.timeZone}
					</p>
				</div>
				{canManage && (
					<button
						id="calendar-add-event"
						type="button"
						disabled={isLoading || Boolean(loadError)}
						onClick={() => openEventDialog(null)}
						className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#183d35] px-4 py-3 text-sm font-bold text-white hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#245f51] disabled:cursor-not-allowed disabled:opacity-60"
					>
						<Plus aria-hidden="true" className="size-4" />
						{calendarText.addEvent}
					</button>
				)}
			</div>

			<div>
				<ul aria-label={calendarText.categories} className="mb-4 flex flex-wrap gap-2">
					{eventTypes.map((type) => {
						const Icon = eventIcons[type];
						return (
							<li key={type} className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold ${eventStyles[type]}`}>
								<Icon aria-hidden="true" className="size-3.5" />
								{calendarText.types[type]}
							</li>
						);
					})}
				</ul>
				<div aria-label={calendarText.title} className="syndilink-calendar h-150 min-w-0 sm:h-176">
					{loadError ? (
						<div className="grid h-full place-content-center gap-4 rounded-2xl border border-[#dce5dd] bg-white p-5 text-center">
							<p role="alert" className="text-sm font-semibold text-[#873d2d]">{loadError}</p>
							<button type="button" onClick={retryLoadingEvents} className="min-h-11 cursor-pointer rounded-xl border border-[#7b8c81] px-4 py-2 text-sm font-bold text-[#183d35] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]">{calendarText.retry}</button>
						</div>
					) : calendar && !isLoading ? (
						<ScheduleXCalendar calendarApp={calendar} />
					) : (
						<div
							role="status"
							className="grid h-full place-items-center rounded-2xl border border-[#dce5dd] bg-white text-sm text-[#5b6961]"
						>
							{calendarText.loading}
						</div>
					)}
				</div>
				<p role="status" aria-atomic="true" className="sr-only">
					<span key={announcement.id}>{announcement.text}</span>
				</p>
			</div>

			{!isLoading && !loadError && <section aria-labelledby="upcoming-events-title">
				<div className="mb-4 flex items-center justify-between gap-3">
					<h3 id="upcoming-events-title" className="text-lg font-extrabold text-[#183d35]">
						{calendarText.upcoming}
					</h3>
					<CalendarDays aria-hidden="true" className="size-5 text-[#245f51]" />
				</div>
				{upcomingEvents.length > 0 ? (
					<ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
						{upcomingEvents.map((event) => {
							const start = Temporal.ZonedDateTime.from(event.start).withTimeZone(calendarTimeZone);
							const end = Temporal.ZonedDateTime.from(event.end).withTimeZone(calendarTimeZone);
							const Icon = eventIcons[event.type];
							return (
								<li key={event.id} className="min-w-0">
									<button
										type="button"
										onClick={() => openEventDialog(event.id)}
										className="flex h-full w-full cursor-pointer items-start gap-3 rounded-2xl border border-[#dce5dd] bg-white p-4 text-start hover:border-[#7b8c81] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
									>
										<span
											aria-hidden="true"
											className="grid min-w-13 shrink-0 place-items-center rounded-xl bg-[#f7f8f4] px-2 py-2 text-[#183d35]"
										>
											<span className="text-xl font-extrabold">{start.day.toLocaleString(lang)}</span>
											<span className="mt-0.5 text-xs">{start.toPlainDate().toLocaleString(lang, { month: "short" })}</span>
										</span>
										<span className="min-w-0 flex-1">
											<span
												className={`mb-2 flex w-fit items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-semibold ${eventStyles[event.type]}`}
											>
												<Icon aria-hidden="true" className="size-3" />
												{calendarText.types[event.type]}
											</span>
											<span dir="auto" className="block text-sm font-bold leading-relaxed text-[#1f2925] wrap-anywhere">
												{event.title}
											</span>
											<time dateTime={start.toInstant().toString()} className="mt-2 block text-xs leading-relaxed text-[#5b6961]">
												{start.toPlainDate().toLocaleString(lang, { day: "numeric", month: "short", year: "numeric" })}
												{!start.toPlainDate().equals(end.toPlainDate()) && <span> - {end.toPlainDate().toLocaleString(lang, { day: "numeric", month: "short", year: "numeric" })}</span>}
												<span className="mt-1 block">
													<bdi>
														{start.toPlainTime().toString({ smallestUnit: "minute" })} -{" "}
														{end.toPlainTime().toString({ smallestUnit: "minute" })}
													</bdi>
												</span>
											</time>
										</span>
										<ChevronRight aria-hidden="true" className="mt-1 size-4 shrink-0 text-[#5b6961] rtl:rotate-180" />
									</button>
								</li>
							);
						})}
					</ul>
				) : (
					<div className="rounded-2xl border border-dashed border-[#7b8c81] bg-white px-5 py-10 text-center">
						<CalendarDays aria-hidden="true" className="mx-auto mb-3 size-7 text-[#5b6961]" />
						<p className="font-bold text-[#183d35]">{calendarText.emptyTitle}</p>
						<p className="mt-2 text-sm text-[#5b6961]">{canManage ? calendarText.emptyManage : calendarText.emptyResident}</p>
					</div>
				)}
			</section>}

			{isDialogOpen && (
				<EventDialog
					key={selectedEventId ?? "new"}
					event={selectedEvent}
					canManage={canManage}
					isPending={isPending}
					requestError={requestError}
					today={today}
					onClose={() => setIsDialogOpen(false)}
					onSave={saveEvent}
					onDelete={deleteEvent}
				/>
			)}
		</section>
	);
}
