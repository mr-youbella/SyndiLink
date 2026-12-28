import { Role } from "@/components/polls/poll-shared";
import { developmentUserId } from "@/lib/buildings/buildings";

const API_URL = "";

async function request<T>(
	path: string,
	options: RequestInit = {},
): Promise<T> {
	const headers = new Headers(options.headers);

	headers.set("x-user-id", developmentUserId);

	if (options.body !== undefined && options.body !== null) {
		headers.set("Content-Type", "application/json");
	}

	const response = await fetch(`${API_URL}/api/polls${path}`, {
		...options,
		headers,
	});

	const body = await response.json().catch(() => null);

	if (!response.ok) {
		throw new Error(body?.message ?? "An error occurred.");
	}

	return body?.data as T;
}

export type ApiPollOption = {
	id: string;
	label: string;
	votes: number;
	percentage: number;
	isMyVote: boolean;
};

export type ApiPoll = {
	id: string;
	buildingId: string;
	question: string;
	description: string | null;
	createdBy: string;
	createdAt: string;
	closesAt: string;
	closedAt: string | null;
	status: string;
	hasVoted: boolean;
	myVote: string | null;
	eligibleMembers: number;
	totalVotes: number;
	participation: number;
	resultsVisible: boolean;
	options: ApiPollOption[];
	creator: {
		id: string;
		name: string;
		role: Role | null;
	};
};

export type CreatePollInput = {
	question: string;
	description: string;
	options: string[];
	closesAt: string;
};

export function getPolls(buildingId: string) {
	return request<ApiPoll[]>(`/${buildingId}`);
}

export function createPoll(
	buildingId: string,
	input: CreatePollInput,
) {
	return request<ApiPoll>(`/${buildingId}`, {
		method: "POST",
		body: JSON.stringify(input),
	});
}

export function submitVote(
	buildingId: string,
	pollId: string,
	optionId: string | null,
) {
	return request<ApiPoll>(`/${buildingId}/${pollId}/votes`, {
		method: "POST",
		body: JSON.stringify({ optionId }),
	});
}

export function closePoll(
	buildingId: string,
	pollId: string,
) {
	return request<ApiPoll>(`/${buildingId}/${pollId}/close`, {
		method: "POST",
	});
}

export function deletePoll(
	buildingId: string,
	pollId: string,
) {
	return request<void>(`/${buildingId}/${pollId}`, {
		method: "DELETE",
	});
}
