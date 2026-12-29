import Fastify from "fastify";
import { pollRoutes } from "./routes/poll.routes.js";

export function buildApp() {
	const app = Fastify({
		logger: true,
	});

	app.get("/health", async () => ({
		status: "ok",
		service: "polls",
	}));

	app.register(pollRoutes, {
		prefix: "/api/polls",
	});

	return app;
}