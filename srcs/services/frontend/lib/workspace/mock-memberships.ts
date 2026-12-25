import { mockBuildings, type MockBuilding } from "@/lib/explore/mock-buildings";

export type BuildingRole = "owner" | "syndic" | "resident";
export type WorkspaceBuilding = Omit<MockBuilding, "city"> & { city: string; createdByUserId?: string };
// export type BuildingMembership = { building: MockBuilding; role: BuildingRole;  };
export type BuildingMembership = {
  building: WorkspaceBuilding;
  role: BuildingRole;
  membership?: {
    status?: "active" | "inactive";
    apartments?: readonly string[];
    memberSince?: string;
  };
};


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
