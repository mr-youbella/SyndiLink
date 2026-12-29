export type Role = "owner" | "syndic" | "resident";
export type Filter = "all" | "active" | "closed";
export type ManageAction = "close" | "delete";
export type Modal = { kind: "create" } | { kind: ManageAction; pollId: string };

export type Poll = {
	id: string;
	question: string;
	description: string;
	createdBy: string;
	createdAt: number;
	closesAt: number;
	closedAt?: number;
	options: {
		id: string;
		label: string;
		votes: number;
		percentage: number;
		isMyVote: boolean;
	}[];
	myVote?: string;
	hasVoted: boolean;
	eligibleMembers: number;
	totalVotes: number;
	participation: number;
	resultsVisible: boolean;
	creator: PollCreator;
};

export type Draft = {
	question: string;
	description: string;
	options: string[];
	closesAt: number;
};

export type PollCreator = {
    id: string;
    name: string;
    role: Role | null;
};

export const DAY = 86_400_000;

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
	return {
		counts: poll.options.map((option) => option.votes),
		total: poll.totalVotes,
		participation: poll.participation,
	};
}

export function hasNeverReceivedVotes(poll: Poll) {
	return poll.totalVotes === 0;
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
