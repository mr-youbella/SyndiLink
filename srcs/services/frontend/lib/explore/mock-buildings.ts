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
	uuid: string;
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
	{
		id: "SL-KHO-001",
		uuid: "11111111-1111-4111-8111-111111111111",
		name: "مبنى سكني",
		city: "khouribga",
		district: "Hay Al Qods",
		image: "/images/residential-hero.webp",
		creatorRole: "owner",
		streetAddress: "Njma sidi moumen",
		currentManagement: "syndic",
		buildingNumber: "134",
		totalApartments: 24,
		postalCode: "22500",
		description: "مبنى سكني يضم فناءً مشتركاً ومكاناً مغطى للدراجات.",
		latitude: 32.880000,
		longitude: -6.900000,
	},
	{
		id: "SL-CAS-002",
		uuid: "22222222-2222-4222-8222-222222222222",
		name: "Résidence Les Jardins d'Anfa",
		city: "casablanca",
		district: "Bourgogne",
		creatorRole: "owner",
		currentManagement: "syndic",
	},
	{
		id: "SL-MAR-003",
		uuid: "33333333-3333-4333-8333-333333333333",
		name: "Résidence Les Palmiers",
		city: "marrakech",
		district: "Guéliz",
		creatorRole: "owner",
		currentManagement: "unassigned",
	},
];

export const mockViewer = { canCreateBuilding: true };
