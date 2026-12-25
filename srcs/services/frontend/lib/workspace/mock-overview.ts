import type { WorkspaceMembership } from "@/lib/buildings/buildings";

export type OverviewApartment = {
	id: string;
	occupied: boolean;
	amountDue: number;
	amountPaid: number
};

export type MonthlyPaymentSummary = {
	expected: number;
	collected: number;
	paidApartments: number;
	unpaidApartments: number;
	percentage: number
};

export type OverviewReport = {
	id: string;
	title: string;
	location: string;
	status: "open" | "inProgress" | "resolved";
	createdAt: string
};

export type OverviewEvent = {
	id: string;
	title: string;
	location: string;
	startsAt: string
};

export type OverviewPoll = {
	id: string;
	question: string;
	votes: number;
	eligibleVoters: number;
	closesAt: string
};

export type OverviewActivity = {
	id: string;
	type: "payment" | "report" | "member" | "event";
	createdAt: string
};

export type BuildingOverviewData = {
	asOf: string;
	totalApartments: number;
	occupiedApartments: number;
	activeMembers: number;
	payments: MonthlyPaymentSummary | null;
	ownPayment: OverviewApartment | null;
	reports: OverviewReport[];
	events: OverviewEvent[];
	polls: OverviewPoll[];
	activities: OverviewActivity[];
};

const mockOverviewProfiles: Record<string, { apartments: number; occupied: number; paid: number; members: number; activePoll: boolean; ownApartment: string | null }> = {
	"SL-KHO-001": { apartments: 24, occupied: 21, paid: 17, members: 32, activePoll: true, ownApartment: null },
	"SL-CAS-002": { apartments: 16, occupied: 14, paid: 11, members: 21, activePoll: true, ownApartment: null },
	"SL-MAR-003": { apartments: 12, occupied: 10, paid: 8, members: 15, activePoll: false, ownApartment: "A-09" },
};

export function summarizeMonthlyPayments(apartments: OverviewApartment[]): MonthlyPaymentSummary {
	const expected = apartments.reduce((total, apartment) => total + apartment.amountDue, 0);
	const collected = apartments.reduce((total, apartment) => total + apartment.amountPaid, 0);
	const paidApartments = apartments.filter((apartment) => apartment.amountDue > 0 && apartment.amountPaid >= apartment.amountDue).length;
	const unpaidApartments = apartments.filter((apartment) => apartment.amountPaid < apartment.amountDue).length;

	return { expected, collected, paidApartments, unpaidApartments, percentage: expected > 0 ? collected / expected * 100 : 0 };
}

export function getMockBuildingOverview({ building, role }: WorkspaceMembership, now: Date): BuildingOverviewData {
	const profile = mockOverviewProfiles[building.id] ?? { apartments: 24, occupied: 21, paid: 17, members: 32, activePoll: false, ownApartment: null };
	const totalApartments = building.totalApartments ?? profile.apartments;
	const apartments: OverviewApartment[] = Array.from({ length: totalApartments }, (_, index) => ({
		id: `A-${String(index + 1).padStart(2, "0")}`,
		occupied: index < profile.occupied,
		amountDue: 50,
		amountPaid: index < profile.paid ? 50 : 0,
	}));
	const occupiedApartments = apartments.filter((apartment) => apartment.occupied).length;
	const activeMembers = Math.min(profile.members, occupiedApartments * 2);
	const canManage = role === "owner" || role === "syndic";
	const ownApartment = apartments.find((apartment) => apartment.id === profile.ownApartment) ?? null;

	function dateAfterHours(hours: number) {
		return new Date(now.getTime() + hours * 60 * 60 * 1000).toISOString();
	}

	const reports: OverviewReport[] = totalApartments === 0 ? [] : [
		{ id: "report-1", title: "Ascenseur en panne", location: "Bloc A", status: "inProgress", createdAt: dateAfterHours(-2) },
		{ id: "report-2", title: "Fuite d'eau", location: "Local technique", status: "open", createdAt: dateAfterHours(-5) },
		{ id: "report-3", title: "Éclairage du couloir", location: "Deuxième étage", status: "resolved", createdAt: dateAfterHours(-24) },
		{ id: "report-4", title: "Porte du garage", location: "Parking", status: "open", createdAt: dateAfterHours(-72) },
	];
	const events: OverviewEvent[] = totalApartments === 0 ? [] : [
		{ id: "event-1", title: "Réunion des résidents", location: "Hall d'entrée", startsAt: dateAfterHours(72) },
		{ id: "event-2", title: "Entretien du réseau d'eau", location: "Local technique", startsAt: dateAfterHours(25) },
		{ id: "event-3", title: "Visite des parties communes", location: "Cour", startsAt: dateAfterHours(-24) },
	];
	const polls: OverviewPoll[] = activeMembers === 0 ? [] : [
		{ id: "poll-1", question: "Quel jour préférez-vous pour la prochaine réunion ?", votes: Math.min(18, activeMembers), eligibleVoters: activeMembers, closesAt: dateAfterHours(profile.activePoll ? 96 : -24) },
		{ id: "poll-2", question: "Faut-il ajouter des plantes dans le hall ?", votes: Math.min(12, activeMembers), eligibleVoters: activeMembers, closesAt: dateAfterHours(-48) },
	];
	const activities: OverviewActivity[] = totalApartments === 0 ? [] : [
		{ id: "activity-1", type: "payment", createdAt: dateAfterHours(-1) },
		{ id: "activity-2", type: "report", createdAt: dateAfterHours(-2) },
		{ id: "activity-3", type: "member", createdAt: dateAfterHours(-6) },
		{ id: "activity-4", type: "event", createdAt: dateAfterHours(-24) },
	];

	return {
		asOf: now.toISOString(),
		totalApartments,
		occupiedApartments,
		activeMembers,
		payments: canManage ? summarizeMonthlyPayments(apartments) : null,
		ownPayment: role === "resident" ? ownApartment : null,
		reports,
		events,
		polls,
		activities: canManage ? activities : activities.filter((activity) => activity.type !== "payment"),
	};
}
