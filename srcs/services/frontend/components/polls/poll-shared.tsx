export type Role = "owner" | "syndic" | "resident";
export type Filter = "all" | "active" | "closed";
export type ManageAction = "close" | "delete";
export type Modal = { kind: "create" } | { kind: ManageAction; pollId: string };

export type Poll = {
	id: string;
	question: string;
	description: string;
	creator: Role;
	createdAt: number;
	closesAt: number;
	closedAt?: number;
	options: string[];
	otherVotes: number[];
	votes: Partial<Record<Role, number>>;
	hasReceivedVotes: boolean;
};

export type Draft = Pick<Poll, "question" | "description" | "options" | "closesAt">;

export const PEOPLE = {
	owner: { name: "Amine El Idrissi", initials: "AE", label: "Owner" },
	syndic: { name: "Sara Bennani", initials: "SB", label: "Syndic" },
	resident: { name: "Youssef Alami", initials: "YA", label: "Resident" },
} satisfies Record<Role, { name: string; initials: string; label: string }>;

export const ROLES: Role[] = ["owner", "syndic", "resident"];
export const MEMBERS = 48;
export const DAY = 86_400_000;
export const INITIAL_DATE = Date.UTC(2026, 11, 18, 15, 17);

export const FOCUS =
	"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]";
export const PANEL = "min-w-0 rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-6";
export const MUTED = "text-[#526159]";
export const TITLE = "font-extrabold text-[#183d35]";
export const PRIMARY = `min-h-11 cursor-pointer rounded-xl bg-[#183d35] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#245f51] disabled:cursor-not-allowed disabled:bg-[#dce5dd] disabled:text-[#526159] ${FOCUS}`;
export const SECONDARY = `min-h-11 cursor-pointer rounded-xl border border-[#7b8c81] bg-white px-4 py-2.5 text-sm font-bold text-[#183d35] hover:bg-[#f7f8f4] disabled:cursor-not-allowed disabled:bg-[#f1f3f1] disabled:text-[#526159] ${FOCUS}`;
export const DANGER = `min-h-11 cursor-pointer rounded-xl bg-[#873d2d] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#6e3024] ${FOCUS}`;
export const FIELD = `min-h-11 min-w-0 rounded-xl border border-[#7b8c81] bg-white px-3 py-2.5 text-sm text-[#1f2925] ${FOCUS}`;

export const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
	dateStyle: "medium",
	timeStyle: "short",
	timeZone: "UTC",
});

export const canManage = (role: Role) => role === "owner" || role === "syndic";
export const isActive = (poll: Poll, now: number) =>
	poll.closedAt === undefined && poll.closesAt > now;

export function results(poll: Poll) {
	const counts = poll.options.map((_, index) => poll.otherVotes[index] ?? 0);
	for (const vote of Object.values(poll.votes)) {
		if (vote !== undefined) counts[vote] += 1;
	}
	const total = counts.reduce((sum, count) => sum + count, 0);
	return { counts, total, participation: Math.round((total / MEMBERS) * 100) };
}

export function hasNeverReceivedVotes(poll: Poll) {
	return !poll.hasReceivedVotes && results(poll).total === 0;
}

export function initialPolls(now: number): Poll[] {
	function make(
		id: string,
		creator: Role,
		question: string,
		description: string,
		options: string[],
		otherVotes: number[],
		createdAgo: number,
		closesIn: number,
		votes: Poll["votes"] = {},
	): Poll {
		return {
			id,
			creator,
			question,
			description,
			options,
			otherVotes,
			createdAt: now - createdAgo,
			closesAt: now + closesIn,
			votes,
			hasReceivedVotes: otherVotes.some((count) => count > 0) || Object.keys(votes).length > 0,
		};
	}

	return [
		make(
			"terrace", "owner",
			"How should we use the shared terrace?",
			"Choose the improvement you would most like to see this spring.",
			["A shaded seating area", "Planters and a small garden", "Keep the space open"],
			[0, 0, 0], DAY / 10, 7 * DAY,
		),
		make(
			"entrance", "syndic",
			"Which entrance improvement should come first?",
			"We will use this feedback to prioritise the next maintenance visit.",
			["Repair the intercom", "Improve the lighting", "Repaint the entrance"],
			[13, 9, 4], DAY, 4 * DAY, { owner: 0, resident: 1 },
		),
		make(
			"meeting", "owner",
			"When should we hold our next residents' meeting?",
			"The meeting will take place in the ground-floor common room.",
			["Saturday at 10:00", "Saturday at 17:00", "Sunday at 11:00"],
			[7, 11, 4], 2 * DAY, 3 * DAY, { syndic: 1 },
		),
		make(
			"cleaning", "syndic",
			"Which day works best for the courtyard clean-up?",
			"One hour together to tidy our shared outdoor space.",
			["Saturday morning", "Sunday morning"],
			[8, 6], 3 * DAY, 90_000,
		),
		make(
			"lights", "syndic",
			"Which lighting should we install in the stairwell?",
			"Thank you for helping choose the new lights.",
			["Warm white", "Neutral white", "Cool white"],
			[23, 12, 4], 12 * DAY, -2 * DAY, { owner: 0, syndic: 0 },
		),
		make(
			"planting", "owner",
			"Where should we place the new entrance planters?",
			"The selected location will be included in the next building update.",
			["Beside the main door", "Along the courtyard wall"],
			[26, 13], 16 * DAY, -5 * DAY, { resident: 1 },
		),
	];
}

export function localDateTime(timestamp: number) {
	const date = new Date(timestamp);
	const pad = (value: number) => String(value).padStart(2, "0");
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function readDraft(form: HTMLFormElement, now: number): Draft {
	const data = new FormData(form);
	const question = String(data.get("question") ?? "").trim();
	const description = String(data.get("description") ?? "").trim();
	const options = data.getAll("option").map((value) => String(value).trim());
	const closesAt = new Date(String(data.get("closing") ?? "")).getTime();

	if (!question || question.length > 240) {
		throw new Error("Enter a question of up to 240 characters.");
	}
	if (description.length > 1000) {
		throw new Error("Keep the description within 1,000 characters.");
	}
	if (options.length < 2 || options.length > 10) {
		throw new Error("Add between 2 and 10 options.");
	}
	if (options.some((option) => !option || option.length > 100)) {
		throw new Error("Each option needs 1 to 100 characters.");
	}
	const normalized = options.map((option) =>
		option.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase(),
	);
	if (new Set(normalized).size !== options.length) {
		throw new Error("Each option must be different.");
	}
	if (!Number.isFinite(closesAt) || closesAt <= now) {
		throw new Error("Choose a closing date and time in the future.");
	}
	return { question, description, options, closesAt };
}
