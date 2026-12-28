import type {
	FastifyReply,
	FastifyRequest,
} from "fastify";

import * as pollService from "../services/poll.service.js";

type Params = {
	buildingId: string;
	pollId: string;
};

function handleError(
	error: unknown,
	reply: FastifyReply,
) {
	const message =
		error instanceof Error
			? error.message
			: "An unexpected error occurred.";

	const status =
		message === "Poll not found."
			? 404
			: message.includes("Only the owner")
				? 403
				: message.includes("not an active member") ||
					message.includes("not eligible")
					? 403
					: message.includes("Invalid") ||
						message.includes("must") ||
						message.includes("cannot") ||
						message.includes("future") ||
						message.includes("different") ||
						message.includes("already closed") ||
						message.includes("no vote") ||
						message.includes("closed") ||
						message.includes("received votes")
						? 400
						: message.includes("Buildings service")
							? 503
							: 500;

	return reply.status(status).send({ message });
}

export async function list(
	request: FastifyRequest<{ Params: Params }>,
	reply: FastifyReply,
) {
	try {
		const data = await pollService.listPolls(
			request.user.buildingId,
			request.user.id,
		);

		return reply.send({ data });
	} catch (error) {
		return handleError(error, reply);
	}
}

export async function create(
	request: FastifyRequest<{ Params: Params }>,
	reply: FastifyReply,
) {
	try {
		const data = await pollService.createPoll(
			request.user.buildingId,
			request.user.id,
			request.user.role,
			request.body as pollService.CreatePollInput,
		);

		return reply.status(201).send({ data });
	} catch (error) {
		return handleError(error, reply);
	}
}

export async function vote(
	request: FastifyRequest<{ Params: Params }>,
	reply: FastifyReply,
) {
	try {
		const body = request.body as {
			optionId: string | null;
		};

		const data = await pollService.vote(
			request.user.buildingId,
			request.params.pollId,
			request.user.id,
			body.optionId,
		);

		return reply.send({
			message: body.optionId === null
				? "Vote cancelled."
				: "Vote saved.",
			data,
		});
	} catch (error) {
		return handleError(error, reply);
	}
}

export async function close(
	request: FastifyRequest<{ Params: Params }>,
	reply: FastifyReply,
) {
	try {
		const data = await pollService.closePoll(
			request.user.buildingId,
			request.params.pollId,
			request.user.role,
		);

		return reply.send({
			message: "Poll closed.",
			data,
		});
	} catch (error) {
		return handleError(error, reply);
	}
}

export async function remove(
	request: FastifyRequest<{ Params: Params }>,
	reply: FastifyReply,
) {
	try {
		const data = await pollService.deletePoll(
			request.user.buildingId,
			request.params.pollId,
			request.user.role,
		);

		return reply.send({
			message: "Poll deleted.",
			data,
		});
	} catch (error) {
		return handleError(error, reply);
	}
}
