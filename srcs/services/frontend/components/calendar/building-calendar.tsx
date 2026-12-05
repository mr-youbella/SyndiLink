"use client";

import "temporal-polyfill/global";
import "@schedule-x/theme-default/dist/index.css";
import { createViewDay, createViewMonthAgenda, createViewMonthGrid, createViewWeek, createViewWeekAgenda } from "@schedule-x/calendar";
import { createEventsServicePlugin } from "@schedule-x/events-service";
import { ScheduleXCalendar, useNextCalendarApp } from "@schedule-x/react";
import { CalendarDays, ChevronRight, Clock3, Megaphone, Plus, Users, Wrench } from "lucide-react";
import { useEffect, useState } from "react";
import { calendarTimeZone, type BuildingEvent } from "@/lib/calendar/building-calendar.mock";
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

export function BuildingCalendar({ membership, initialEvents, today, asOf, }: { membership: BuildingMembership; initialEvents: BuildingEvent[]; today: string; asOf: string; }) {
	const { lang, t } = useLanguage();
	const copy = t.calendar;
	const canManage = membership.role === "owner" || membership.role === "syndic";
	const [events, setEvents] = useState(initialEvents);
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
	const [announcement, setAnnouncement] = useState({ id: 0, text: "" });
	const [eventsService] = useState(() => createEventsServicePlugin());
	const selectedEvent = events.find((event) => event.id === selectedEventId) ?? null;
	const upcomingEvents = events.filter((event) => Temporal.ZonedDateTime.compare(event.end, asOf) > 0);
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
				label: copy.types.meeting,
				lightColors: { main: "#245f51", container: "#e8efe7", onContainer: "#183d35" },
			},
			maintenance: {
				colorName: "maintenance",
				label: copy.types.maintenance,
				lightColors: { main: "#9c624a", container: "#f7eee8", onContainer: "#794b37" },
			},
			announcement: {
				colorName: "announcement",
				lightColors: { main: "#355761", container: "#edf2f3", onContainer: "#355761" },
				label: copy.types.announcement,
			},
		},
		events: initialEvents.map((event) => toCalendarEvent(event, copy.types[event.type])),
		plugins: [eventsService],
		callbacks: { onEventClick: (event) => openEventDialog(String(event.id)) },
	});

	useEffect(() => {
		if (!calendar)
			return;

		eventsService.set(events.map((event) => toCalendarEvent(event, copy.types[event.type])));
	}, [events, eventsService, calendar, copy.types]);

	function openEventDialog(id: string | null) {
		setSelectedEventId(id);
		setIsDialogOpen(true);
	}

	function saveEvent(event: BuildingEvent) {
		if (!canManage)
			return;

		const isExistingEvent = events.some((item) => item.id === event.id);
		let statusMessage = copy.eventAdded;

		if (isExistingEvent) {
			setEvents((current) => current.map((item) => {
				if (item.id === event.id)
					return event;

				return item;
			}));
			statusMessage = copy.eventUpdated;
		} else {
			setEvents((current) => [...current, event]);
		}

		setIsDialogOpen(false);
		setAnnouncement((current) => ({ id: current.id + 1, text: statusMessage }));
	}

	function deleteEvent(id: string) {
		if (!canManage)
			return;

		setEvents((current) => current.filter((event) => event.id !== id));
		setIsDialogOpen(false);
		setAnnouncement((current) => ({ id: current.id + 1, text: copy.eventDeleted }));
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
						{copy.title}
					</h2>
					<p className="mt-2 text-sm leading-relaxed text-[#5b6961]">{copy.intro}</p>
					<p className="mt-3 flex items-center gap-1.5 text-xs text-[#5b6961]">
						<Clock3 aria-hidden="true" className="size-3.5" />
						{copy.timeZone}
					</p>
				</div>
				{canManage && (
					<button
						id="calendar-add-event"
						type="button"
						onClick={() => openEventDialog(null)}
						className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#183d35] px-4 py-3 text-sm font-bold text-white hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#245f51]"
					>
						<Plus aria-hidden="true" className="size-4" />
						{copy.addEvent}
					</button>
				)}
			</div>

			<div>
				<ul aria-label={copy.categories} className="mb-4 flex flex-wrap gap-2">
					{eventTypes.map((type) => {
						const Icon = eventIcons[type];
						return (
							<li key={type} className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold ${eventStyles[type]}`}>
								<Icon aria-hidden="true" className="size-3.5" />
								{copy.types[type]}
							</li>
						);
					})}
				</ul>
				<div aria-label={copy.title} className="syndilink-calendar h-150 min-w-0 sm:h-176">
					{calendar ? (
						<ScheduleXCalendar calendarApp={calendar} />
					) : (
						<div
							role="status"
							className="grid h-full place-items-center rounded-2xl border border-[#dce5dd] bg-white text-sm text-[#5b6961]"
						>
							{copy.loading}
						</div>
					)}
				</div>
				<p role="status" aria-atomic="true" className="sr-only">
					<span key={announcement.id}>{announcement.text}</span>
				</p>
			</div>

			<section aria-labelledby="upcoming-events-title">
				<div className="mb-4 flex items-center justify-between gap-3">
					<h3 id="upcoming-events-title" className="text-lg font-extrabold text-[#183d35]">
						{copy.upcoming}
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
												{copy.types[event.type]}
											</span>
											<span dir="auto" className="block text-sm font-bold leading-relaxed text-[#1f2925] wrap-anywhere">
												{event.title}
											</span>
											<time dateTime={start.toInstant().toString()} className="mt-2 block text-xs leading-relaxed text-[#5b6961]">
												{start.toPlainDate().toLocaleString(lang, { day: "numeric", month: "short", year: "numeric" })}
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
						<p className="font-bold text-[#183d35]">{copy.emptyTitle}</p>
						<p className="mt-2 text-sm text-[#5b6961]">{canManage ? copy.emptyManage : copy.emptyResident}</p>
					</div>
				)}
			</section>

			{isDialogOpen && (
				<EventDialog
					key={selectedEventId ?? "new"}
					event={selectedEvent}
					canManage={canManage}
					today={today}
					onClose={() => setIsDialogOpen(false)}
					onSave={saveEvent}
					onDelete={deleteEvent}
				/>
			)}
		</section>
	);
}
