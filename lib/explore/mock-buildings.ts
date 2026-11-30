import type { Lang } from "@/lib/langs/messages";

type LocalizedName = Record<Lang, string>;

export const cities = {
	khouribga: { en: "Khouribga", fr: "Khouribga", ar: "خريبكة" },
	casablanca: { en: "Casablanca", fr: "Casablanca", ar: "الدار البيضاء" },
	marrakech: { en: "Marrakech", fr: "Marrakech", ar: "مراكش" },
} satisfies Record<string, LocalizedName>;

export type City = keyof typeof cities;

export type MockBuilding = {
	id: string;
	name: string;
	city: City;
	district: string;
	image?: string;
	creatorRole: "owner" | "syndic";
	currentManagement: "syndic" | "owner" | "unassigned";
	streetAddress?: string;
	buildingNumber?: string;
	postalCode?: string;
	description?: string;
	totalApartments?: number;
	latitude?: number;
	longitude?: number;
};

export const mockBuildings: MockBuilding[] = [

];

export const mockViewer = { canCreateBuilding: true };
