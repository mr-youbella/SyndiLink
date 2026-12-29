import dotenv from "dotenv";
import path from "node:path";

dotenv.config({
    path: path.resolve(process.cwd(), "../../.env"),
});

import Fastify from "fastify";
import { prisma } from "./lib/prisma.js";
import { verifyPassword, hashPassword } from "./utils/password.js";
import { registerSchema, verifyEmailSchema, resendVerificationSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } from "./schemas/auth.schema.js";
import { Prisma } from "./generated/prisma/client.js";
import { randomInt, createHash, randomBytes } from "node:crypto";
import { sendVerificationEmail, sendPasswordResetEmail } from "./lib/mailer.js";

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

app.post("/api/auth/forgot-password", async (req, reply) => {
	const result = forgotPasswordSchema.safeParse(req.body);
	if (!result.success){
		return(reply.code(400).send({
			message: "Invalid email",
		}));
	}
	const { email } = result.data;
	const user = await prisma.user.findUnique({
		where: { email },
	});
	if (!user){
		return(reply.code(200).send({
			message: "If the email exists, a password reset link will be sent.",
		}));
	}
	const resetToken = randomBytes(32).toString("hex");
	const tokenHash = createHash("sha256").update(resetToken).digest("hex");
	await prisma.$transaction([
		prisma.authToken.updateMany({
			where: {
				userId: user.id,
				purpose: "PASSWORD_RESET",
				consumedAt: null,
			},
			data: {
				consumedAt: new Date(),
			},
		}),
		prisma.authToken.create({
			data: {
				userId: user.id,
				purpose: "PASSWORD_RESET",
				tokenHash,
				expiresAt: new Date(Date.now() + 10 * 60 * 1000),
			},
		}),
	]);
	const resetLink = `${process.env.FRONTEND_URL}/en/reset-password?token=${resetToken}`;
	await sendPasswordResetEmail(user.email, resetLink);
		return reply.code(200).send({
			message: "If the email exists, a password reset link will be sent.",
		});
})

app.post("/api/auth/reset-password", async (req, reply) => {
	const result = resetPasswordSchema.safeParse(req.body);
	if (!result.success)
		return(reply.code(400).send({
			message: "Invalid token or password",
		}));
	const { token, password } = result.data;
	const tokenHash = createHash("sha256").update(token).digest("hex");
	const resetToken = await prisma.authToken.findUnique({
		where: { tokenHash },
	});
	if (!resetToken || resetToken.purpose !== "PASSWORD_RESET" || resetToken.consumedAt || resetToken.expiresAt <= new Date()) {
		return reply.code(400).send({
			message: "Invalid or expired reset link",
		});
	}
	const hashPass = await hashPassword(password);
	try {
		await prisma.$transaction(async (tx) => {
			const consumed = await tx.authToken.updateMany({
				where: {
					id: resetToken.id,
					purpose: "PASSWORD_RESET",
					consumedAt: null,
					expiresAt: { gt: new Date() },
				},
				data: {
					consumedAt: new Date(),
				},
			});
			if (consumed.count !== 1)
				throw new Error("INVALID_RESET_TOKEN");
			await tx.user.update({
				where: {
					id: resetToken.userId
				},
				data: {
					passwordHash: hashPass
				},
			});
			await tx.session.updateMany({
				where: {
					userId: resetToken.userId,
					revokedAt: null,
				},
				data: {
					revokedAt: new Date(),
				},
			});
		});
	}
 	catch (error) {
		if (error instanceof Error && error.message === "INVALID_RESET_TOKEN")
			return reply.code(400).send({
				message: "Invalid or expired reset link",
			});
		req.log.error(error);
		return reply.code(500).send({
			message: "Something went wrong",
		});
	}
	return(reply.code(200).send({
		message: "Password reset successfully",
	}));
});

console.log(
    "AUTH_DATABASE_URL loaded:",
    Boolean(process.env.AUTH_DATABASE_URL)
);

// Health check route
app.get("/health", async (_request, _reply) => {
	await prisma.$queryRaw`SELECT 1`;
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