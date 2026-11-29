"use client";

import { ArrowRight, Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/lib/langs/language-provider";

const inputStyle = "min-h-12 w-full rounded-xl border border-[#7b8c81] bg-white px-4 py-3 text-base text-[#1f2925] placeholder:text-[#5b6961] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-sm";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
	const { lang, t } = useLanguage();
	const authText = t.auth;
	const isRegister = mode === "register";
	const [showPassword, setShowPassword] = useState(false);
	const [passwordMismatch, setPasswordMismatch] = useState(false);

	return (
		<>
			<button type="button" className="mt-7 flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-[#c4d4c9] bg-white px-4 py-3 text-sm font-bold text-[#1f2925] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]">
				<Image src="/images/google-logo.png" alt="Google" width={20} height={20} />
				{authText.google}
			</button>

			<div className="my-6 flex items-center gap-4">
				<div aria-hidden="true" className="h-px flex-1 bg-[#dce5dd]" />
				<p className="text-xs font-semibold text-[#5b6961]">{authText.emailDivider}</p>
				<div aria-hidden="true" className="h-px flex-1 bg-[#dce5dd]" />
			</div>

			<form onChange={() => { setPasswordMismatch(false) }} className="space-y-5">
				<div>
					<label htmlFor="auth-email" className="mb-2 block text-sm font-bold text-[#183d35]">{authText.email}</label>
					<input id="auth-email" name="email" type="email" dir="ltr" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder="you@example.com" required className={inputStyle} />
				</div>

				<div>
					<div className="mb-2 flex flex-wrap items-center justify-between gap-2">
						<label htmlFor="auth-password" className="text-sm font-bold text-[#183d35]">{authText.password}</label>
						{!isRegister && <button type="button" className="cursor-pointer rounded-sm text-xs font-bold text-[#245f51] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]">{authText.forgot}</button>}
					</div>
					<div dir="ltr" className="relative">
						<input id="auth-password" name="password" type={showPassword ? "text" : "password"} autoComplete={isRegister ? "new-password" : "current-password"} aria-describedby={isRegister ? "auth-password-hint" : undefined} required className={`${inputStyle} pe-14`} />
						<button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? authText.hidePassword : authText.showPassword} aria-pressed={showPassword} aria-controls={isRegister ? "auth-password auth-confirm-password" : "auth-password"} className="absolute inset-e-1 top-1/2 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-[#5b6961] hover:bg-[#f7f8f4] hover:text-[#183d35] focus-visible:outline-2 focus-visible:outline-[#245f51]">
							{showPassword ? <EyeOff aria-hidden="true" className="size-5" /> : <Eye aria-hidden="true" className="size-5" />}
						</button>
					</div>
					{isRegister && <p id="auth-password-hint" className="mt-2 text-xs text-[#5b6961]">{authText.passwordHint}</p>}
				</div>

				{isRegister && (
					<div>
						<label htmlFor="auth-confirm-password" className="mb-2 block text-sm font-bold text-[#183d35]">{authText.confirmPassword}</label>
						<input id="auth-confirm-password" name="confirmPassword" type={showPassword ? "text" : "password"} dir="ltr" autoComplete="new-password" aria-invalid={passwordMismatch} aria-describedby={passwordMismatch ? "auth-password-error" : undefined} required className={`${inputStyle} ${passwordMismatch ? "border-[#a33232]" : ""}`} />
					</div>
				)}
				<p id="auth-password-error" role="alert" className="mt-2 text-sm text-[#a33232]">{authText.passwordMismatch}</p>

				<button type="submit" className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-[#183d35] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]">
					{isRegister ? t.createAccount : t.signIn}
					<ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
				</button>
			</form>

			<p className="mt-6 flex flex-wrap justify-center gap-x-2 gap-y-1 text-sm text-[#5b6961]">
				{authText[mode].switchPrompt}
				<Link href={`/${lang}/${isRegister ? "login" : "register"}`} className="rounded-sm font-extrabold text-[#245f51] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]">{isRegister ? t.signIn : t.createAccount}</Link>
			</p>
		</>
	);
}
