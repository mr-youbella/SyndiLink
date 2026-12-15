import { mockBuildings, type MockBuilding } from "@/lib/explore/mock-buildings";

export type BuildingRole = "owner" | "syndic" | "resident";
// export type BuildingMembership = { building: MockBuilding; role: BuildingRole;  };
export type BuildingMembership = {
  building: MockBuilding;
  role: BuildingRole;
  membership?: {
    status?: "active" | "inactive";
    apartments?: readonly string[];
    memberSince?: string;
  };
};
export type PendingJoinRequest = { building: Pick<MockBuilding, "id" | "name" | "city">; status: "pending" };


const mockRoles: Record<string, BuildingRole> = {
	"SL-KHO-001": "owner",
	"SL-CAS-002": "syndic",
	"SL-MAR-003": "resident",
};

// export const mockMemberships: BuildingMembership[] = mockBuildings.filter((building) => building.id in mockRoles).map((building) => ({ building, role: mockRoles[building.id] }));
export const mockMemberships: BuildingMembership[] =
  mockBuildings
    .filter((building) => building.id in mockRoles)
    .map((building) => ({
      building,
      role: mockRoles[building.id],
      membership: {
        status: "active",
        apartments: [],
        memberSince: "2026-09-15",
      },
    }));
export const mockPendingRequests: PendingJoinRequest[] = [
	{
		building: { id: "SL-CAS-004", name: "Résidence Al Amal", city: "casablanca" },
		status: "pending",
	},
];
