import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { BuildingCalendar } from "@/components/calendar/building-calendar";
import { calendarTimeZone, getMockBuildingEvents } from "@/lib/calendar/building-calendar.mock";
import { isLang, messages } from "@/lib/langs/messages";
import { mockMemberships } from "@/lib/workspace/mock-memberships";

type CalendarPageProps = { params: Promise<{ lang: string; buildingId: string }> };

export const instant = false;

export async function generateMetadata({ params }: CalendarPageProps): Promise<Metadata> {
	const { lang, buildingId } = await params;
	const membership = mockMemberships.find(({ building }) => building.id === buildingId);

	if (!isLang(lang) || !membership)
		notFound();

	return { title: `${messages[lang].calendar.title} | ${membership.building.name} | SyndiLink`, robots: { index: false } };
}

export default async function BuildingCalendarPage({ params }: CalendarPageProps) {
	const { lang, buildingId } = await params;
	const membership = mockMemberships.find(({ building }) => building.id === buildingId);

	if (!isLang(lang) || !membership)
		notFound();
	await connection();

	const asOf = Temporal.Now.zonedDateTimeISO(calendarTimeZone);
	const today = asOf.toPlainDate().toString();

	return (
		<BuildingCalendar
			key={`${lang}-${buildingId}`}
			membership={membership}
			initialEvents={getMockBuildingEvents(today)}
			today={today}
			asOf={asOf.toString({ offset: "never" })}
		/>
	);
}
