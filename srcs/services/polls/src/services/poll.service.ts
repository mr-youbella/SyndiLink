import {
	PollRole,
	Prisma,
} from "@prisma/client";

import {
	getActiveBuildingMember,
	getActiveBuildingMembers,
} from "./buildings.client.js";

import { prisma } from "../config/database.js";

export type CreatePollInput = {
	question: string;
	description?: string;
	options: string[];
	closesAt: string;
};

const MANAGERS: PollRole[] = ["owner", "syndic"];

function canManage(role: PollRole) {
	return MANAGERS.includes(role);
}

function isActive(poll: {
	closed_at: Date | null;
	closes_at: Date;
}, now = new Date()) {
	return poll.closed_at === null && poll.closes_at > now;
}

function validateDraft(input: CreatePollInput) {
	const question = input.question?.trim();
	const description = input.description?.trim() ?? "";
	const options = input.options?.map((option) =>
		option.trim().replace(/\s+/g, " "),
	);
	const closesAt = new Date(input.closesAt);

	if (!question || question.length > 240) {
		throw new Error("Question must contain 1 to 240 characters.");
	}

	if (description.length > 1000) {
		throw new Error("Description cannot exceed 1000 characters.");
	}

	if (!Array.isArray(options) || options.length < 2 || options.length > 10) {
		throw new Error("A poll must contain between 2 and 10 options.");
	}

	if (options.some((option) => !option || option.length > 100)) {
		throw new Error("Each option must contain 1 to 100 characters.");
	}

	const normalized = options.map((option) =>
		option.normalize("NFKC").toLowerCase(),
	);

	if (new Set(normalized).size !== options.length) {
		throw new Error("Poll options must be different.");
	}

	if (!Number.isFinite(closesAt.getTime()) || closesAt <= new Date()) {
		throw new Error("Closing date must be in the future.");
	}

	return { question, description, options, closesAt };
}

export async function listPolls(
	buildingId: string,
	userId: string,
) {
	const member = await getActiveBuildingMember(
		buildingId,
		userId,
	);

	if (!member) {
		throw new Error(
			"You are not an active member of this building.",
		);
	}

	const now = new Date();

	await prisma.poll.updateMany({
		where: {
			building_id: buildingId,
			closed_at: null,
			closes_at: { lte: now },
		},
		data: {
			closed_at: now,
		},
	});

	const polls = await prisma.poll.findMany({
		where: { building_id: buildingId },
		orderBy: [
			{ closed_at: "asc" },
			{ created_at: "desc" },
		],
		include: {
			options: {
				orderBy: { position: "asc" },
				include: {
					votes: {
						select: { user_id: true },
					},
				},
			},
			eligible: {
				select: {
					poll_member_id: true,
				},
			},
		},
	});

	const creatorIds = [
		...new Set(polls.map((poll) => poll.created_by)),
	];

	const creators = await prisma.pollMember.findMany({
		where: {
			building_id: buildingId,
			user_id: {
				in: creatorIds,
			},
		},
		select: {
			user_id: true,
			display_name: true,
			role: true,
		},
	});

	const creatorsById = new Map(
		creators.map((creator) => [creator.user_id, creator]),
	);
	return polls.map((poll) => {
		const creator = creatorsById.get(poll.created_by);
		const myVote = poll.options.find((option) =>
			option.votes.some(
				(vote) => vote.user_id === userId,
			),
		);

		const totalVotes = poll.options.reduce(
			(total, option) => total + option.votes.length,
			0,
		);

		const active = isActive(poll, now);

		const showResults =
			canManage(member.role) ||
			!active ||
			Boolean(myVote);

		return {
			id: poll.id,
			buildingId: poll.building_id,
			question: poll.question,
			description: poll.description ?? "",
			creator: {
				id: poll.created_by,
				name: creator?.display_name ?? "Unknown member",
				role: creator?.role ?? null,
			},
			createdBy: poll.created_by,
			createdAt: poll.created_at,
			closesAt: poll.closes_at,
			closedAt: poll.closed_at,
			status: active ? "active" : "closed",
			hasVoted: Boolean(myVote),
			myVote: myVote?.id ?? null,
			eligibleMembers: poll.eligible.length,
			totalVotes,
			participation: poll.eligible.length
				? Math.round(
					(totalVotes / poll.eligible.length) * 100,
				)
				: 0,
			resultsVisible: showResults,
			options: poll.options.map((option) => ({
				id: option.id,
				label: option.label,
				votes: showResults
					? option.votes.length
					: null,
				percentage:
					showResults && totalVotes > 0
						? Math.round(
							(option.votes.length / totalVotes) * 100,
						)
						: null,
				isMyVote: myVote?.id === option.id,
			})),
		};
	});
}

export async function createPoll(
	buildingId: string,
	userId: string,
	role: PollRole,
	input: CreatePollInput,
) {
	if (!canManage(role)) {
		throw new Error(
			"Only the owner and syndic can create polls.",
		);
	}

	const draft = validateDraft(input);

	// Buildings est la source de vérité des membres actifs.
	const members = await getActiveBuildingMembers(
		buildingId,
	);

	if (!members.some((member) => member.user_id === userId)) {
		throw new Error(
			"The creator is not an active building member.",
		);
	}

	if (members.length === 0) {
		throw new Error(
			"No eligible members were found.",
		);
	}

	return prisma.$transaction(async (tx) => {
		// Synchroniser les membres actifs dans Polls.
		// Ces enregistrements servent aux relations
		// poll_eligible_voters et à l'historique des votes.

		const pollMembers = [];

		for (const member of members) {
			const pollMember = await tx.pollMember.upsert({
				where: {
					building_id_user_id: {
						building_id: buildingId,
						user_id: member.user_id,
					},
				},
				create: {
					building_id: buildingId,
					user_id: member.user_id,
					display_name: member.user_id,
					role: member.role,
					is_active: true,
				},
				update: {
					role: member.role,
					is_active: true,
				},
				select: {
					id: true,
				},
			});

			pollMembers.push(pollMember);
		}

		const poll = await tx.poll.create({
			data: {
				building_id: buildingId,
				created_by: userId,
				question: draft.question,
				description: draft.description || null,
				closes_at: draft.closesAt,

				options: {
					create: draft.options.map(
						(label, position) => ({
							label,
							position,
						}),
					),
				},

				eligible: {
					create: pollMembers.map((member) => ({
						poll_member_id: member.id,
					})),
				},
			},
			include: {
				options: {
					orderBy: {
						position: "asc",
					},
				},
			},
		});

		return poll;
	});
}

export async function vote(
	buildingId: string,
	pollId: string,
	userId: string,
	optionId: string | null,
) {
	return prisma.$transaction(async (tx) => {
		const poll = await tx.poll.findFirst({
			where: {
				id: pollId,
				building_id: buildingId,
			},
			include: { options: true },
		});

		if (!poll) {
			throw new Error("Poll not found.");
		}

		if (!isActive(poll)) {
			throw new Error("This poll is closed.");
		}

		const eligible = await tx.pollEligibleVoter.findFirst({
			where: {
				poll_id: pollId,
				member: {
					user_id: userId,
				},
			},
		});

		if (!eligible) {
			throw new Error("You are not eligible to vote in this poll.");
		}

		const existingVote = await tx.pollVote.findUnique({
			where: {
				poll_id_user_id: {
					poll_id: pollId,
					user_id: userId,
				},
			},
		});

		if (optionId === null) {
			if (!existingVote) {
				throw new Error("You have no vote to cancel.");
			}

			await tx.pollVote.delete({
				where: {
					poll_id_user_id: {
						poll_id: pollId,
						user_id: userId,
					},
				},
			});

			return { cancelled: true };
		}

		const optionExists = poll.options.some(
			(option) => option.id === optionId,
		);

		if (!optionExists) {
			throw new Error("Invalid poll option.");
		}

		const savedVote = await tx.pollVote.upsert({
			where: {
				poll_id_user_id: {
					poll_id: pollId,
					user_id: userId,
				},
			},
			create: {
				poll_id: pollId,
				option_id: optionId,
				user_id: userId,
			},
			update: {
				option_id: optionId,
			},
		});

		return {
			cancelled: false,
			vote: savedVote,
		};
	}, {
		isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
	});
}

export async function closePoll(
	buildingId: string,
	pollId: string,
	role: PollRole,
) {
	if (!canManage(role)) {
		throw new Error("Only the owner and syndic can close polls.");
	}

	const poll = await prisma.poll.findFirst({
		where: {
			id: pollId,
			building_id: buildingId,
		},
	});

	if (!poll) {
		throw new Error("Poll not found.");
	}

	if (!isActive(poll)) {
		throw new Error("This poll is already closed.");
	}

	return prisma.poll.update({
		where: { id: pollId },
		data: { closed_at: new Date() },
	});
}

export async function deletePoll(
	buildingId: string,
	pollId: string,
	role: PollRole,
) {
	if (!canManage(role)) {
		throw new Error("Only the owner and syndic can delete polls.");
	}

	const poll = await prisma.poll.findFirst({
		where: {
			id: pollId,
			building_id: buildingId,
		},
		include: {
			_count: { select: { votes: true } },
		},
	});

	if (!poll) {
		throw new Error("Poll not found.");
	}

	if (poll._count.votes > 0) {
		throw new Error("A poll that has received votes cannot be deleted.");
	}

	await prisma.poll.delete({
		where: { id: pollId },
	});

	return { deleted: true };
}
