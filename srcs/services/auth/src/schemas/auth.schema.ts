import { z } from "zod";

const emailSchema = z.string().trim().toLowerCase().pipe(z.email({ error: "Invalid email address" }));

const passwordSchema = z.string().min(8, "Password must contain at least 8 characters").regex(/[A-Z]/, "Password must contain an uppercase letter").regex(/[^A-Za-z0-9]/, "Password must contain a symbol");

export const registerSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
  })

export const verifyEmailSchema = z.object({
    email: emailSchema,
    code: z.string().regex(/^\d{6}$/, "Verification code must be 6 digits"),
});

export const resendVerificationSchema = z.object({
    email: emailSchema,
});

export const loginSchema = z.object({
    email: emailSchema,
    password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
	email: emailSchema,
});

export const resetPasswordSchema = z.object({
    token: z.string().min(1, "Token is required"),
    password: passwordSchema,
});
