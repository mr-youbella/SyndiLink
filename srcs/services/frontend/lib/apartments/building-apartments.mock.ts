import type { BuildingMembership } from "@/lib/workspace/mock-memberships";

export type Apartment = { id: string; number: string; occupied: boolean; ownerId: string | null; ownerName?: string };
export type ApartmentStatus = "registered" | "unregistered" | "vacant";
export type Floor = { id: string; number: number; apartments: Apartment[] };
export type ApartmentOwner = { id: string; name: string; photo?: string };
export type BuildingApartmentsData = { currentUserId: string; floors: Floor[]; owners: ApartmentOwner[] };

const mockOwners: ApartmentOwner[] = [
	{ id: "me", name: "Younes Oubellal" },
	{ id: "wissal", name: "Wissal Kannoufi" },
	{ id: "amine", name: "Amine Alaoui" },
	{ id: "omar", name: "Omar El Fassi" },
	{ id: "noura", name: "Noura Benali" },
	{ id: "yassine", name: "Yassine Berrada" },
	{ id: "salma", name: "Salma El Amrani" },
	{ id: "mehdi", name: "Mehdi Tahiri" },
	{ id: "asmae", name: "Asmae Idrissi" },
	{ id: "hamza", name: "Hamza Bennani" },
	{ id: "imane", name: "Imane Mansouri" },
	{ id: "ayoub", name: "Ayoub Chraibi" },
	{ id: "fatima", name: "Fatima Zahra Alami" },
	{ id: "othman", name: "Othman Amrani" },
	{ id: "safae", name: "Safae El Fassi" },
	{ id: "ilyas", name: "Ilyas Tazi" },
	{ id: "hafsa", name: "Hafsa Ait Ali" },
	{ id: "karim", name: "Karim Bennis" },
	{ id: "hind", name: "Hind El Khatib" },
	{ id: "adil", name: "Adil Rami" },
	{ id: "khadija", name: "Khadija Rahmani" },
	{ id: "rachid", name: "Rachid Amali" },
	{ id: "zineb", name: "Zineb Bakkali" },
	{ id: "anas", name: "Anas Benjelloun" },
	{ id: "meryem", name: "Meryem Lahlou" },
	{ id: "soufiane", name: "Soufiane Azizi" },
	{ id: "ikram", name: "Ikram Saidi" },
	{ id: "bilal", name: "Bilal Cherkaoui" },
	{ id: "samira", name: "Samira El Idrissi" },
	{ id: "walid", name: "Walid Alaoui" },
	{ id: "leila", name: "Leila Amrani" },
	{ id: "said", name: "Said Benkirane" },
];

const mockBuildingFloors: Record<string, Floor[]> = {
	"SL-KHO-001": [
		{
			id: "kho-floor-0",
			number: 0,
			apartments: [
				{ id: "kho-001", number: "001", occupied: true, ownerId: "omar" },
				{ id: "kho-002", number: "002", occupied: true, ownerId: "amine" },
				{ id: "kho-003", number: "003", occupied: true, ownerId: "wissal" },
				{ id: "kho-004", number: "004", occupied: true, ownerId: null, ownerName: "Hicham El Mansouri" },
				{ id: "kho-005", number: "005", occupied: false, ownerId: null },
			],
		},
		{
			id: "kho-floor-1",
			number: 1,
			apartments: [
				{ id: "kho-101", number: "101", occupied: true, ownerId: "zineb" },
				{ id: "kho-102", number: "102", occupied: true, ownerId: null, ownerName: "Amina Berrada" },
				{ id: "kho-103", number: "103", occupied: true, ownerId: "soufiane" },
				{ id: "kho-104", number: "104", occupied: true, ownerId: "ikram" },
				{ id: "kho-105", number: "105", occupied: true, ownerId: null, ownerName: "Mustapha Tazi" },
			],
		},
		{
			id: "kho-floor-2",
			number: 2,
			apartments: [
				{ id: "kho-201", number: "201", occupied: true, ownerId: "hafsa" },
				{ id: "kho-202", number: "202", occupied: true, ownerId: "hind" },
				{ id: "kho-203", number: "203", occupied: true, ownerId: "adil" },
				{ id: "kho-204", number: "204", occupied: true, ownerId: "rachid" },
			],
		},
		{
			id: "kho-floor-3",
			number: 3,
			apartments: [
				{ id: "kho-301", number: "301", occupied: true, ownerId: "imane" },
				{ id: "kho-302", number: "302", occupied: true, ownerId: null, ownerName: "Latifa Benali" },
				{ id: "kho-303", number: "303", occupied: true, ownerId: "othman" },
				{ id: "kho-304", number: "304", occupied: true, ownerId: null, ownerName: "Jamal Ait Ali" },
				{ id: "kho-305", number: "305", occupied: false, ownerId: null },
			],
		},
		{
			id: "kho-floor-4",
			number: 4,
			apartments: [
				{ id: "kho-401", number: "401", occupied: true, ownerId: "salma" },
				{ id: "kho-402", number: "402", occupied: true, ownerId: "asmae" },
				{ id: "kho-403", number: "403", occupied: true, ownerId: "hamza" },
			],
		},
		{
			id: "kho-floor-5",
			number: 5,
			apartments: [
				{ id: "kho-501", number: "501", occupied: true, ownerId: "me" },
				{ id: "kho-502", number: "502", occupied: false, ownerId: null },
			],
		},
	],
	"SL-CAS-002": [
		{
			id: "cas-floor-0",
			number: 0,
			apartments: [
				{ id: "cas-b01", number: "B-01", occupied: true, ownerId: "omar" },
				{ id: "cas-b02", number: "B-02", occupied: true, ownerId: "amine" },
				{ id: "cas-b03", number: "B-03", occupied: true, ownerId: null, ownerName: "Rachida Tahiri" },
				{ id: "cas-b04", number: "B-04", occupied: true, ownerId: "hafsa" },
				{ id: "cas-b05", number: "B-05", occupied: false, ownerId: null },
			],
		},
		{
			id: "cas-floor-1",
			number: 1,
			apartments: [
				{ id: "cas-b11", number: "B-11", occupied: true, ownerId: "salma" },
				{ id: "cas-b12", number: "B-12", occupied: true, ownerId: null, ownerName: "Ahmed El Amrani" },
				{ id: "cas-b13", number: "B-13", occupied: true, ownerId: "hamza" },
				{ id: "cas-b14", number: "B-14", occupied: true, ownerId: "imane" },
			],
		},
		{
			id: "cas-floor-2",
			number: 2,
			apartments: [
				{ id: "cas-b21", number: "B-21", occupied: true, ownerId: "fatima" },
				{ id: "cas-b22", number: "B-22", occupied: true, ownerId: "othman" },
				{ id: "cas-b23", number: "B-23", occupied: true, ownerId: "ilyas" },
				{ id: "cas-b24", number: "B-24", occupied: true, ownerId: null, ownerName: "Sanaa Alami" },
				{ id: "cas-b25", number: "B-25", occupied: true, ownerId: "meryem" },
			],
		},
		{
			id: "cas-floor-3",
			number: 3,
			apartments: [
				{ id: "cas-b31", number: "B-31", occupied: true, ownerId: "walid" },
				{ id: "cas-b32", number: "B-32", occupied: false, ownerId: null },
			],
		},
		{ id: "cas-floor-4", number: 4, apartments: [] },
	],
	"SL-MAR-003": [
		{
			id: "mar-floor-0",
			number: 0,
			apartments: [
				{ id: "mar-a01", number: "A-01", occupied: false, ownerId: null },
				{ id: "mar-a02", number: "A-02", occupied: false, ownerId: null },
				{ id: "mar-a03", number: "A-03", occupied: true, ownerId: "omar" },
				{ id: "mar-a04", number: "A-04", occupied: true, ownerId: null, ownerName: "Abdelilah Bennani" },
			],
		},
		{
			id: "mar-floor-1",
			number: 1,
			apartments: [
				{ id: "mar-a05", number: "A-05", occupied: true, ownerId: "meryem" },
				{ id: "mar-a06", number: "A-06", occupied: true, ownerId: null, ownerName: "Nadia Bennis" },
				{ id: "mar-a07", number: "A-07", occupied: true, ownerId: "hamza" },
				{ id: "mar-a08", number: "A-08", occupied: true, ownerId: "amine" },
			],
		},
		{
			id: "mar-floor-2",
			number: 2,
			apartments: [
				{ id: "mar-a09", number: "A-09", occupied: true, ownerId: "me" },
				{ id: "mar-a10", number: "A-10", occupied: true, ownerId: "walid" },
				{ id: "mar-a11", number: "A-11", occupied: true, ownerId: null, ownerName: "Khalid Cherkaoui" },
				{ id: "mar-a12", number: "A-12", occupied: true, ownerId: "wissal" },
			],
		},
	],
};

export function getApartmentStatus(apartment: Apartment): ApartmentStatus {
	if (!apartment.occupied)
		return "vacant";
	if (apartment.ownerId)
		return "registered";
	return "unregistered";
}

export function getMockBuildingApartments({ building }: BuildingMembership): BuildingApartmentsData {
	const floors = mockBuildingFloors[building.id] ?? [];
	return { currentUserId: "me", floors, owners: mockOwners };
}
