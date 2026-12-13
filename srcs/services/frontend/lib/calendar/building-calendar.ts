import "temporal-polyfill/global";

export type BuildingEvent = {
	id: string;
	title: string;
	description: string;
	start: string;
	end: string;
	type: "meeting" | "maintenance" | "announcement";
};

export type BuildingEventDraft = Omit<BuildingEvent, "id">;

export const calendarTimeZone = "Africa/Casablanca";
