export type Profile = {
    firstName: string;
    lastName: string;
    username: string;
    phone: string;
    photo: string;
};
export type Security = { email: string; password: string; google: boolean; twoFactor: boolean };
export type NotificationPreferences = {
    inApp: boolean;
    browser: boolean;
    emailNotifications: boolean;
    sounds: boolean;
};
export type BuildingMembership = {
    id: string;
    name: string;
    role: "owner" | "syndic" | "resident";
    otherManagers: number;
};
export type DeletionScenario = "resident" | "owner" | "syndic" | "blocked";

export const initialProfile: Profile = {
    firstName: "Younes",
    lastName: "El Amrani",
    username: "younes_amrani",
    phone: "+212 612 345 678",
    photo: "",
};
export const initialSecurity: Security = {
    email: "younes@example.com",
    password: "DemoPass123!",
    google: true,
    twoFactor: false,
};
export const initialNotifications: NotificationPreferences = {
    inApp: true,
    browser: true,
    emailNotifications: true,
    sounds: true,
};
export const createdAt = "2026-09-14T10:00:00+01:00";
export const previewCode = "123456";

export const membershipScenarios: Record<DeletionScenario, BuildingMembership[]> = {
    resident: [
        { id: "SL-KHO-001", name: "Résidence Les Oliviers", role: "resident", otherManagers: 2 },
    ],
    owner: [{ id: "SL-CAS-002", name: "Résidence Al Waha", role: "owner", otherManagers: 1 }],
    syndic: [{ id: "SL-MAR-003", name: "Résidence Atlas", role: "syndic", otherManagers: 1 }],
    blocked: [
        { id: "SL-KHO-001", name: "Résidence Les Oliviers", role: "owner", otherManagers: 0 },
        { id: "SL-MAR-003", name: "Résidence Atlas", role: "syndic", otherManagers: 0 },
        { id: "SL-CAS-002", name: "Résidence Al Waha", role: "resident", otherManagers: 2 },
    ],
};
