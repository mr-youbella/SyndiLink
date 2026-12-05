import "temporal-polyfill/global";

export type BuildingEvent = {
	id: string;
	title: string;
	description: string;
	start: string;
	end: string;
	type: "meeting" | "maintenance" | "announcement";
};

export const calendarTimeZone = "Africa/Casablanca";

export function getMockBuildingEvents(today: string): BuildingEvent[] {
	const date = Temporal.PlainDate.from(today);
	const samples: { title: string; description: string; type: BuildingEvent["type"]; days: number; start: string; end: string }[] = [
		{
			title: "اجتماع سكان العمارة",
			description: "اجتماع لمناقشة المصاريف الشهرية، نظافة العمارة والإصلاحات المقبلة. المرجو حضور جميع السكان.",
			type: "meeting",
			days: 1,
			start: "18:00",
			end: "19:30",
		},
		{
			title: "انقطاع الماء",
			description: "سيتم قطع الماء مؤقتا بسبب أشغال الصيانة. المرجو أخذ الاحتياطات اللازمة.",
			type: "announcement",
			days: 2,
			start: "09:00",
			end: "12:00",
		},
		{
			title: "Elevator Maintenance",
			description: "The elevator will be temporarily unavailable during scheduled maintenance. Please use the stairs.",
			type: "maintenance",
			days: 3,
			start: "10:00",
			end: "12:00",
		},
		{
			title: "Nettoyage des parties communes",
			description: "Nettoyage des escaliers, du hall et de l'entrée de l'immeuble.",
			type: "maintenance",
			days: 4,
			start: "08:30",
			end: "10:30",
		},
		{
			title: "صيانة الإنارة",
			description: "إصلاح مصابيح الإنارة في مدخل العمارة والممرات المشتركة.",
			type: "maintenance",
			days: 6,
			start: "14:00",
			end: "16:00",
		},
		{
			title: "Building Inspection",
			description: "The syndic will inspect common areas and identify any necessary repairs or improvements.",
			type: "meeting",
			days: 8,
			start: "11:00",
			end: "12:00",
		},
	];

	return samples.map((event, index) => {
		const eventDate = date.add({ days: event.days }).toString();
		return {
			id: `mock-event-${index + 1}`,
			title: event.title,
			description: event.description,
			type: event.type,
			start: Temporal.PlainDateTime.from(`${eventDate}T${event.start}`).toZonedDateTime(calendarTimeZone).toString({ offset: "never" }),
			end: Temporal.PlainDateTime.from(`${eventDate}T${event.end}`).toZonedDateTime(calendarTimeZone).toString({ offset: "never" }),
		};
	});
}
