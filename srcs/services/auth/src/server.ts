import dotenv from "dotenv";
import path from "node:path";

dotenv.config({
    path: path.resolve(process.cwd(), "../../.env"),
});

import Fastify from "fastify";
import { prisma } from "./lib/prisma.js";
import { verifyPassword, hashPassword } from "./utils/password.js";
import { registerSchema, verifyEmailSchema, resendVerificationSchema, loginSchema } from "./schemas/auth.schema.js";
import { Prisma } from "./generated/prisma/client.js";
import { randomInt, createHash } from "node:crypto";
import { sendVerificationEmail } from "./lib/mailer.js";

const app = Fastify({
    logger: true,
});

//disconnect prisma when fastify closes
app.addHook("onClose", async () => {
    await prisma.$disconnect();
});

app.post("/api/auth/register", async (req, reply) => {
	const result = registerSchema.safeParse(req.body);
	if (!result.success){
		return(reply.code(400).send({
			message: "Validation failed",
		}));
	}
	const { email, password } = result.data;
	const existUser = await prisma.user.findUnique({
		where: { email },
	});
	if (existUser){
		return(reply.code(409).send({
			message: "Email already registered",
		}));
	}
	const hashPass = await hashPassword(password);
	try{
		const user = await prisma.user.create({
			data: {
				email,
				passwordHash: hashPass,
				emailVerifiedAt: null,
			}
		});
		const verificationCode = randomInt(100000, 1000000).toString();
		const verificationCodeHash = createHash("sha256").update(verificationCode).digest("hex");
		await prisma.authToken.create({
			data: {
				userId: user.id,
				purpose: "EMAIL_VERIFICATION",
				tokenHash: verificationCodeHash,
				expiresAt: new Date(Date.now() + 10 * 60 * 1000),
			},
		});
		await sendVerificationEmail(user.email, verificationCode);
		return reply.code(201).send({
			message: "Verification code will be sent to your email",
			user: {
				email: user.email,
			},
    	});
	}
	catch(error){
		if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")
			return(reply.code(409).send({
				message: "Email already registered",
		}));
		throw error;
	}
});

app.post("/api/auth/verify-email", async (req, reply) => {
    const result = verifyEmailSchema.safeParse(req.body);
    if (!result.success) {
        return reply.code(400).send({
            message: "Validation failed",
        });
    }
    const { email, code } = result.data;
	const user = await prisma.user.findUnique({
    	where: { email },
	});
	if (!user) {
		return(reply.code(404).send({
			message: "Invalid verification request",
		}));
	}
	if (user.emailVerifiedAt){
		return(reply.code(400).send({
			message: "Email is already verified",
		}))
	}
	const token = await prisma.authToken.findFirst({
		where: {
			userId: user.id,
			purpose: "EMAIL_VERIFICATION",
			consumedAt: null,
		},
		orderBy: {
			createdAt: "desc",
		},
	});
	if (!token) {
		return(reply.code(400).send({
			message: "Invalid or expired verification code",
		}));
	}
	if (token.attempts >= 5) {
		return reply.code(429).send({
			message: "Too many incorrect attempts. Request a new verification code.",
		});
	}
	if (token.expiresAt < new Date()) {
		await prisma.authToken.update({
			where: {
				id: token.id,
			},
			data: {
				consumedAt: new Date(),
			},
		});
		return(reply.code(400).send({
			message: "Verification code has expired",
		}))
	}
	const submittedCodeHash = createHash("sha256").update(code).digest("hex");
	if (submittedCodeHash !== token.tokenHash) {
		const attempts = token.attempts + 1;
		await prisma.authToken.update({
			where: {
				id: token.id,
			},
			data: {
				attempts,
				...(attempts >= 5 ? { consumedAt: new Date() } : {}),
			},
		});
		return(reply.code(attempts >= 5 ? 429 : 400).send({
			message: attempts >= 5 ? "Too many incorrect attempts. Request a new verification code." : "Invalid verification code",
		}));
	}
	await prisma.$transaction([
		prisma.user.update({
			where: {
				id: user.id,
			},
			data: {
				emailVerifiedAt: new Date(),
			},
		}),
		prisma.authToken.update({
			where: {
				id: token.id,
			},
			data: {
				consumedAt: new Date(),
			}
		}),
	]);
	return(reply.code(200).send({
		message: "Email verified successfully",
	}));
});

app.post("/api/auth/resend-verification", async (req, reply) => {
	const result = resendVerificationSchema.safeParse(req.body);
	if (!result.success) {
        return reply.code(400).send({
            message: "Validation failed",
        });
    }
	const { email } = result.data;
	const user = await prisma.user.findUnique({
    	where: { email },
	});
	if (!user) {
		return(reply.code(404).send({
			message: "Invalid verification request",
		}));
	}
	if (user.emailVerifiedAt){
		return(reply.code(400).send({
			message: "Email is already verified",
		}))
	}
	const verificationCode = randomInt(100000, 1000000).toString();
	const verificationCodeHash = createHash("sha256").update(verificationCode).digest("hex");
	await prisma.$transaction([
		prisma.authToken.updateMany({
			where: {
				userId: user.id,
				purpose: "EMAIL_VERIFICATION",
				consumedAt: null,
			},
			data: {
				consumedAt: new Date(),
			},
		}),
		prisma.authToken.create({
			data: {
				userId: user.id,
				purpose: "EMAIL_VERIFICATION",
				tokenHash: verificationCodeHash,
				expiresAt: new Date(Date.now() + 10 * 60 * 1000),
			},
		}),
	]);
	await sendVerificationEmail(user.email, verificationCode);
	return( reply.code(200).send({
		message: "A new verification code has been sent to your email",
	}));
});

app.post("/api/auth/login", async (req, reply) => {
	const result = loginSchema.safeParse(req.body);
	if(!result.success){
		return reply.code(400).send({
            message: "Invalid email or password format",
        });
	}
	const { email, password } = result.data;
	const user = await prisma.user.findUnique({
		where: { email },
	});
	if (!user) {
		return(reply.code(401).send({
			message: "Invalid email or password",
		}));
	}
	if (!user.emailVerifiedAt) {
		return(reply.code(403).send({
			message: "Please verify your email before signing in",
		}));
	}
	if (!user.passwordHash){
		return(reply.code(401).send({
			message: "Invalid email or password",
		}))
	}
	const isValidPass = await verifyPassword(password, user.passwordHash);
	if(!isValidPass){
		return(reply.code(401).send({
			message: "Invalid email or password",
		}))
	}
	return( reply.code(200).send({
		message: "Login successful",
	}));
});

console.log(
    "AUTH_DATABASE_URL loaded:",
    Boolean(process.env.AUTH_DATABASE_URL)
);

// Health check route
app.get("/health", async (_request, _reply) => {
	prisma.$queryRaw`SELECT 1`;
    return {
        status: "ok",
        service: "auth",
    };
});

// Start server
const start = async () => {
    try {
		await prisma.$connect();
        await app.listen({
            port: 4001,
            host: "0.0.0.0",
        });

        console.log("Auth service running on port 4001");
    }
	catch (error) {
        app.log.error(error);
        await app.close();
        process.exit(1);
    }
};

start();