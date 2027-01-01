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
import { randomInt, createHash, randomBytes, timingSafeEqual, } from "node:crypto";
import { sendVerificationEmail, sendPasswordResetEmail } from "./lib/mailer.js";
import { googleClient, googleOAuthEnabled} from "./config/google.js";
import cookie from "@fastify/cookie";
import { CodeChallengeMethod } from "google-auth-library";
import { createSession } from "./utils/session.js";
import { generateAccessToken } from "./utils/jwt.js";
import { generateRefreshToken, hashRefreshToken } from "./utils/token.js";
const app = Fastify({
    logger: true,
});

await app.register(cookie);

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
	const refreshToken = await createSession(user.id, req);
	const accessToken = await generateAccessToken(user.id);
	reply.setCookie("refresh_token", refreshToken, {
		path: "/api/auth",
		httpOnly: true,
		secure: true,
		sameSite: "lax",
		maxAge: 7 * 24 * 60 * 60,
	});
	return (reply.send({
		message: "Login successful",
		accessToken,
		completeProfile: Boolean(user.fullName?.trim() && user.username?.trim()),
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

app.get<{
    Querystring: {
        lang?: string;
    };
}>("/api/auth/google", async (req, reply) => {
	const requestedLang = req.query.lang;
	const lang = ["en", "fr", "ar"].includes(requestedLang ?? "") ? requestedLang! : "en";
	try{
		if (!googleOAuthEnabled || !googleClient)
			return(reply.redirect(
				`${process.env.FRONTEND_URL}/${lang}/login?oauth_error=google_unavailable`
			));
		const state = randomBytes(32).toString("hex");
		const nonce = randomBytes(32).toString("hex");
		const { codeVerifier, codeChallenge } = await googleClient.generateCodeVerifierAsync();
		const cookieOptions = {
			path: "/api/auth/google/callback",
			httpOnly: true,
			secure: true,
			sameSite: "lax" as const,
			maxAge: 600,
		};
		reply.setCookie("google_oauth_state", state, cookieOptions);
		reply.setCookie("google_oauth_code_verifier", codeVerifier, cookieOptions);
		reply.setCookie("google_oauth_nonce", nonce, cookieOptions);
		reply.setCookie("google_oauth_lang", lang, cookieOptions);
		const authorizationUrl = googleClient.generateAuthUrl({
			scope: ["openid", "email", "profile"],
			state,
			nonce,
			code_challenge: codeChallenge,
			code_challenge_method: CodeChallengeMethod.S256,
			prompt: "select_account",
		});
		return (reply.redirect(authorizationUrl));
	}
	catch(error){
		req.log.error(error, "Google OAuth initialization failed");
		return(reply.redirect(`${process.env.FRONTEND_URL}/${lang}/login?oauth_error=authentication_failed`));
	}
});

app.get<{
	Querystring: {
		code?: string,
		state?: string,
		error?: string,
	};
}>("/api/auth/google/callback", async (req, reply) => {
	const requestedLang = req.cookies.google_oauth_lang;
    const lang = ["en", "fr", "ar"].includes(requestedLang ?? "") ? requestedLang! : "en";
    const redirectToLogin = (errorCode: string) => {
        return (reply.redirect(`${process.env.FRONTEND_URL}/${lang}/login?oauth_error=${errorCode}`));
    };
	try{
		if (!googleOAuthEnabled || !googleClient)
    		return (redirectToLogin("google_unavailable"));
		const { code, state, error } = req.query;
		const savedState = req.cookies.google_oauth_state;
		const codeVerifier = req.cookies.google_oauth_code_verifier;
		const savedNonce = req.cookies.google_oauth_nonce;
		const cookiePath = { path: "/api/auth/google/callback" };
		reply.clearCookie("google_oauth_state", cookiePath);
		reply.clearCookie("google_oauth_code_verifier", cookiePath);
		reply.clearCookie("google_oauth_nonce", cookiePath);
		reply.clearCookie("google_oauth_lang", cookiePath);
		if (!savedState || !codeVerifier || !savedNonce || !state)
			return redirectToLogin("invalid_request");
		const receivedStateBuffer = Buffer.from(state);
		const savedStateBuffer = Buffer.from(savedState);
		if (receivedStateBuffer.length !== savedStateBuffer.length || !timingSafeEqual(receivedStateBuffer, savedStateBuffer))
			return redirectToLogin("invalid_state");
		if (error)
			return redirectToLogin("google_cancelled");
		if (!code)
			return redirectToLogin("authentication_failed");
		const { tokens } = await googleClient.getToken({
			code,
			codeVerifier,
		});
		if(!tokens.id_token)
			return redirectToLogin("authentication_failed");
		const ticket = await googleClient.verifyIdToken({
			idToken: tokens.id_token,
			audience: process.env.GOOGLE_CLIENT_ID,
		});
		const payload = ticket.getPayload();
		if (!payload || !payload.sub || !payload.email || payload.email_verified !== true || payload.nonce !== savedNonce)
			return redirectToLogin("identity_verification_failed");
		const googleId = payload.sub;
		const email = payload.email.toLowerCase().trim();
		const existingOAuthAccount = await prisma.oAuthAccount.findUnique({
			where: {
				provider_providerAccountId: {
					provider: "GOOGLE",
					providerAccountId: googleId,
				},
			},
			include: {
				user: true,
			},
		});
		let user;
		if (existingOAuthAccount){
			user = existingOAuthAccount.user;
			req.log.info(
				{userId: user.id},
				"Existing Google account found",
			);
		}
		else{
			const existingUser = await prisma.user.findUnique({
				where: {
					email,
				},
			});
			if (existingUser)
				return redirectToLogin("account_exists");
			user = await prisma.user.create({
				data: {
					email,
					fullName: payload.name ?? null,
					emailVerifiedAt: new Date(),
					oauthAccounts: {
						create: {
							provider: "GOOGLE",
							providerAccountId: googleId,
						},
					},
				},
			});
			req.log.info( { userId: user.id },"New Google user created", );
		}
		const refreshToken = await createSession(user.id, req);
		reply.setCookie("refresh_token", refreshToken, {
			path: "/api/auth",
			httpOnly: true,
			secure: true,
			sameSite: "lax",
			maxAge: 7 * 24 * 60 * 60,
		});
		const completeProfile = Boolean(user.fullName?.trim() && user.username?.trim());
		const redirect = completeProfile ? `/${lang}/my-workspace` : `/${lang}/complete-profile`;
		return reply.redirect(`${process.env.FRONTEND_URL}${redirect}`);
	}
	catch (error) {
		req.log.error(error, "Google OAuth callback failed");
		return(reply.redirect(
			`${process.env.FRONTEND_URL}/${lang}/login?oauth_error=authentication_failed`
		));
	}
});

app.post("/api/auth/refresh", async (req, reply) => {
	try{
		const refreshToken = req.cookies.refresh_token;
		if (!refreshToken)
			return(reply.code(401).send({
				message: "Authentication required.",
			}));
		const refreshTokenHash = hashRefreshToken(refreshToken);
		const session = await prisma.session.findUnique({
			where: { refreshTokenHash },
		});
		const now = new Date();
		if (!session || session.revokedAt || session.expiresAt <= now)
		{
			reply.clearCookie("refresh_token", { path: "/api/auth" });
			return(reply.code(401).send({
				message: "Invalid or expired session."
			}));
		}
		const newRefreshToken = generateRefreshToken();
		const newrefreshTokenHash = hashRefreshToken(newRefreshToken);
		const expiresAt = new Date();
		expiresAt.setDate(expiresAt.getDate() + 7);
		const accessToken = await generateAccessToken(session.userId);
		const updated = await prisma.session.updateMany({
            where: {
                id: session.id,
                refreshTokenHash,
                revokedAt: null,
                expiresAt: { gt: now },
            },
            data: {
                refreshTokenHash: newrefreshTokenHash,
                expiresAt,
                lastUsedAt: now,
            },
        });
		if (updated.count !== 1){
			reply.clearCookie("refresh_token", { path: "/api/auth" });
			return(reply.code(401).send({
				message: "Invalid or expired session."}));
		}
		reply.setCookie("refresh_token", newRefreshToken, {
            path: "/api/auth",
            httpOnly: true,
            secure: true,
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60,
        });
        return(reply.send({ accessToken }));
	}
	catch(error){
		req.log.error(error, "Token refresh failed");

        return(reply.code(500).send({
            message: "Internal server error.",
        }));
	}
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