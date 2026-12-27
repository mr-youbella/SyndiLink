"use client";

import Header from "@/components/header/header";
import { useLanguage } from "@/lib/langs/language-provider";
import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { House, Eye, EyeOff, ArrowLeft, ArrowRight, Mail, KeyRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type PageType = "forgot_password" | "new_password";

export default function ForgotPasswordForm( {type, token}: {type: PageType, token?: string | undefined})
{
	const [password, setPassword] = useState("");
	const [passwordError, setPasswordError] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [confirmPassword, setConfirmPassword] = useState("");
	const [confirmPasswordError, setConfirmPasswordError] = useState("");
	const [email, setEmail] = useState("");
	const [emailError, setEmailError] = useState("");
	const [serverError, setServerError] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [successMessage, setSuccessMessage] = useState("");
	const router = useRouter();

	function validEmail()
	{
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
		{
			setEmailError(forgotPass.emailError);
			return false;
		}
		setEmailError("");
		return true;
	};
	function validPassword()
	{
		if (!/^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/.test(password))
		{
			setPasswordError(loginText.passwordError);
			return false;
		}
		setPasswordError("");
		return true;
	}
	function validConfirmPassword()
	{
		if (!confirmPassword || confirmPassword !== password)
		{
			setConfirmPasswordError(loginText.confirmPasswordError);
			return false;
		}
		setConfirmPasswordError("");
		return true;
	}
	function validForm()
	{
		if (type === "new_password")
		{
			const isValidPassword = validPassword();
			const isValidConfirmPassword = validConfirmPassword();
			return (isValidPassword && isValidConfirmPassword);
		}
		else if (type === "forgot_password")
		{
			const isValidEmail = validEmail();
			return (isValidEmail);
		}
		return false;
	}
	async function handleSubmit(e: SubmitEvent<HTMLFormElement>)
	{
    	e.preventDefault();
		setServerError("");
		setSuccessMessage("");
   		const isValid = validForm();
    	if (!isValid)
        	return;
		if (type === "new_password" && !token) {
			setServerError("Invalid or missing reset link.");
			return	;
		}
		setIsLoading(true);
		try {
			const response = await fetch( type === "forgot_password" ? "/api/auth/forgot-password" : "/api/auth/reset-password",{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(
					type === "forgot_password" ? { email } : { token, password }
				),
			});
			const data = await response.json();
			if (!response.ok) {
				setServerError(data.message || "Something went wrong. Please try again.");
				return ;
			}
			if (type === "forgot_password")
				setSuccessMessage(data.message);
			else
				router.push(`/${lang}/login`);
		}
		catch{
			setServerError("Something went wrong. Please try again.");
		}
		finally {
			setIsLoading(false);
		}
	}
	const { lang, t } = useLanguage();
	const loginText = t.auth;
	const forgotPass = t.forgotPassword;
	return (
		<div className="min-h-screen flex flex-col">
			<Header lang={lang} />
			<main className="flex-1 flex justify-center items-center bg-[#F7F8F3] px-3 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-10">
				<div className="w-full max-w-lg sm:max-w-3xl lg:max-w-250  h-fit sm:min-h-180 lg:min-h-0 grid grid-cols-1 lg:grid-cols-2 overflow-hidden rounded-2xl border border-[#D9DCD5] bg-white shadow-md">
					<section className="relative hidden lg:block h-full w-full overflow-hidden">
						<Image
							src="/images/residential-hero.webp"
							alt="residence_img"
							fill
							sizes="(max-width: 768px) 100vw, 50vw"
							className="object-cover"
						/>
						<div className="absolute inset-0 bg-linear-to-t from-[#173c32]"/>
						<div className="absolute text-white bottom-12 left-11 right-11">
							<House size={38} strokeWidth={1.7} className="mb-5 border border-white/20 rounded-[10px] p-2 bg-white/10" />
							<h1 className="font-bold text-3xl leading-tight">{loginText.heroTitle}<br/>{loginText.restheroTitle}</h1>
							<div className="w-12 h-1 bg-[#d69a7e] my-5" />
							<p className="text-sm text-white/80 leading-relaxed">
								{loginText.heroDescription}<br/>{loginText.restheroDescription}
							</p>
						</div>
					</section>
					<section className="flex flex-col sm:justify-center lg:justify-start py-9 sm:py-7 lg:py-12 px-6 sm:px-10 lg:px-12">
						<div className="w-full sm:max-w-lg sm:mx-auto lg:max-w-none">
							{type === "forgot_password" &&
								<div className="w-full flex flex-col items-center text-center">
									<Mail size={20} strokeWidth={1.5} className="text-[#206956] bg-[#a0b8ae68] mb-5 w-18.75 h-18.75 rounded-xl p-2" />
									<h1 className="font-bold text-3xl">{forgotPass.forgotPasswordTitle}</h1>
									<span className="text-xs sm:text-sm lg:text-xs text-[#6B756D] font-normal mt-1.5">{forgotPass.forgotPasswordDescription}</span>
								</div>
							}
							{type === "new_password" &&
								<div className="w-full">
									<KeyRound size={20} strokeWidth={1.5} className="text-[#206956] bg-[#a0b8ae68] mb-5 w-18.75 h-18.75 rounded-xl p-2" />
									<h1 className="font-bold text-3xl">{forgotPass.title}</h1>
									<span className="text-xs sm:text-sm lg:text-xs text-[#6B756D] font-normal mt-1.5">{forgotPass.description}</span>
								</div>
							}
							<form onSubmit={handleSubmit} noValidate>
								{type === "forgot_password" && 
									<div className="mt-6 sm:mt-8 lg:mt-6">
										<p className="text-[#173C32] text-sm sm:text-base lg:text-sm font-semibold">{loginText.emailAddress}</p>
										<input 
											placeholder={loginText.emailPlaceholder} type="email" 
											className="mt-2.5 w-full h-12 sm:h-13.5 lg:h-11 border-[#8d948f] border-[0.8px] rounded-lg text-sm sm:text-base lg:text-sm ps-4 pe-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] cursor-text"
											value={email}
											onChange={(e) => setEmail(e.target.value)}
										/>
										{emailError && (
												<p className="text-xs sm:text-sm lg:text-xs text-[#B36B6B] mt-1.5">
													{emailError}
												</p>
										)}
										{serverError && (
												<p className="text-xs sm:text-sm lg:text-xs text-[#B36B6B] mt-1.5">
													{serverError}
												</p>
										)}
										{successMessage && (
											<p className="text-xs sm:text-sm lg:text-xs text-[#245f51] mt-1.5">
												{successMessage}
											</p>
										)}
									</div>
								}
								{type === "new_password" &&
									<div className="mt-5 sm:mt-7 lg:mt-5">
										<div className="flex justify-between items-center">
											<p className="text-[#173C32] text-sm sm:text-base lg:text-sm font-semibold">{forgotPass.newPassword}</p>
										</div>
										<div className="relative w-full">
											<input
												type={showPassword ? "text" : "password"}
												value={password}
												placeholder={forgotPass.newPasswordPlaceholder}
												className="mt-2.5 w-full h-12 sm:h-13.5 lg:h-11 border-[#8d948f] border-[0.8px] rounded-lg text-sm sm:text-base lg:text-sm ps-4 pe-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] cursor-text"
												onChange={(e) => setPassword(e.target.value)}
											/>
											<button
												type="button"
												className="absolute inset-e-2.5 top-1/2 mt-1.25 -translate-y-1/2 text-[#6B756D] cursor-pointer hover:bg-[#F7F8F3] p-2 rounded-md transition-colors focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
												onClick={() => setShowPassword(!showPassword)}>
												{showPassword ? (<EyeOff size={18} strokeWidth={2} />) : (<Eye size={18} strokeWidth={2} />)}
											</button>					
										</div>
										{passwordError && (
												<p className="text-xs sm:text-sm lg:text-xs text-[#B36B6B] mt-1.5">
												{passwordError}
												</p>
										)}
											<p className="font-light text-xs sm:text-sm lg:text-xs text-[#6B756D] mt-1.5">{loginText.passwordHint}</p>
									</div>
								}					
								{type === "new_password" &&
									<div className="mt-5 sm:mt-7 lg:mt-5">
										<p className="text-[#173C32] text-sm sm:text-base lg:text-sm font-semibold">{forgotPass.confirmPassword}</p>
										<div className="relative w-full">
											<input 
												type={showPassword ? "text" : "password"}
												placeholder={forgotPass.confirmPasswordPlaceholder}
												className="mt-2.5 w-full h-12 sm:h-13.5 lg:h-11 border-[#8d948f] border-[0.8px] rounded-lg text-sm sm:text-base lg:text-sm ps-4 pe-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] cursor-text"
												value={confirmPassword}
												onChange={(e) => setConfirmPassword(e.target.value)}
											/>
										</div>
										{confirmPasswordError && (
												<p className="text-xs sm:text-sm lg:text-xs text-[#B36B6B] mt-1.5">
													{confirmPasswordError}
												</p>
										)}
									</div>
								}
								{type === "new_password" && serverError && (
									<p className="text-xs sm:text-sm lg:text-xs text-[#B36B6B] mt-1.5">
										{serverError}
									</p>
								)}
								{type === "forgot_password" &&
									<div className="mt-7 sm:mt-9 lg:mt-7">
										<button type="submit" disabled={isLoading} className="w-full h-12 sm:h-13.5 lg:h-11 text-sm sm:text-base lg:text-sm font-semibold border border-[#D9DCD5] rounded-[10px] flex items-center justify-center gap-2 bg-[#173C32] hover:bg-green-900 text-white cursor-pointer focus-visible:outline-offset-3 focus-visible:outline-[#245f51] disabled:opacity-60 disabled:cursor-not-allowed">
   											{isLoading ? "Sending..." : forgotPass.sendResetLink}
										</button>
									</div>
								}
								{type === "new_password" &&
									<div className="mt-7 sm:mt-9 lg:mt-7">
										<button 
											type="submit" disabled={isLoading}
											className="w-full h-12 sm:h-13.5 lg:h-11 text-sm sm:text-base lg:text-sm font-semibold border border-[#D9DCD5] rounded-[10px] flex items-center justify-center gap-2 bg-[#173C32] hover:bg-green-900 text-white cursor-pointer focus-visible:outline-offset-3 focus-visible:outline-[#245f51]">
											{isLoading ? "Resetting..." : forgotPass.resetPassword}
										</button>
									</div>
								}
							</form>
							<div className={`mt-6 sm:mt-8 lg:mt-6 w-full flex justify-center items-center ${lang === "ar" ? "gap-2" : "gap-0"}`}>
								<Link className="flex gap-2 text-sm sm:text-base lg:text-sm text-[#194b3f] font-bold items-center hover:underline cursor-pointer" href={`/${lang}/${"login"}`}>	
									{lang === "ar" ? (<ArrowRight size={15} strokeWidth={2}/>) : (<ArrowLeft size={15} strokeWidth={2}/>)}	
									{forgotPass.backToSignIn}
								</Link>
							</div>
						</div>
					</section>
				</div>
			</main>
		</div>
	);
}
