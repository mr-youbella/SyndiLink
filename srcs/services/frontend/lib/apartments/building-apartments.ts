export type ApartmentMember = { id: string; name: string; photo?: string };
export type Apartment = { id: string; number: string; members: ApartmentMember[]; externalName?: string | null };
export type ApartmentStatus = "registered" | "unregistered" | "vacant";
export type Floor = { id: string; number: number; apartments: Apartment[] };
export type BuildingApartmentsData = { currentUserId: string; floors: Floor[]; availableMembers: ApartmentMember[] };

export function getApartmentStatus(apartment: Apartment): ApartmentStatus {
	if (apartment.members.length > 0)
		return "registered";
	return apartment.externalName ? "unregistered" : "vacant";
}

export type ApartmentAssignment = { memberIds: string[]; external_name: string | null };
