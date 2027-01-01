"use client";

import Header from "@/components/header/header";
import { useLanguage } from "@/lib/langs/language-provider";
import { useState, type SubmitEvent, useEffect } from "react";
import { House, Eye, ArrowLeft, ArrowRight, EyeOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

type PageType = "register" | "signin";

export default function AuthPage( {type}: {type: PageType})
{
	const router = useRouter();
	const [password, setPassword] = useState("");
	const [passwordError, setPasswordError] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [confirmPassword, setConfirmPassword] = useState("");
	const [confirmPasswordError, setConfirmPasswordError] = useState("");
	const [email, setEmail] = useState("");
	function validEmail()
	{
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        	return false;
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
		const isValidEmail = validEmail();
		const isValidPassword = validPassword();
		if (type === "register")
		{
			const isValidConfirmPassword = validConfirmPassword();
			return (isValidEmail && isValidPassword && isValidConfirmPassword);
		}
		else if (type === "signin")
			return (isValidEmail && isValidPassword);
		return false;
	}
	async function handleSubmit(e: SubmitEvent<HTMLFormElement>)
	{
		e.preventDefault();
		setServerError("");
		const isValid = validForm();
    	if (!isValid)
    	    return ;
		setIsLoading(true);
		try {
			const response = await fetch(`${type === "register" ? "/api/auth/register" : "/api/auth/login"}`,{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					email,
					password,
				}),
			});
			const data = await response.json();
			if (!response.ok) {
				setServerError(data.message || "Something went wrong. Please try again.");
				return;
			}
			if (type === "register")
			{
				sessionStorage.setItem("verificationEmail", email);
				router.push(`/${lang}/verify-email`);
			}
			else
    			router.push(data.completeProfile ? `/${lang}/my-workspace` : `/${lang}/complete-profile`);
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
	const [isLoading, setIsLoading] = useState(false);
	const [serverError, setServerError] = useState("");
	useEffect(() => {
		const params = new URLSearchParams(window.location.search);
		const errorCode = params.get("oauth_error");
		if (!errorCode)
			return;
		const errorMessage =
			loginText.googleErrors[
				errorCode as keyof typeof loginText.googleErrors
			];
		if (errorMessage)
			setServerError(errorMessage);
		window.history.replaceState({}, "", window.location.pathname);
	}, [loginText]);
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
							<div className="text-[#6B756D]">
								<Link className="flex gap-2 text-sm sm:text-base lg:text-sm font-semibold items-center cursor-pointer hover:text-[#173C32]" href="/">
									{lang === "ar" ? (<ArrowRight size={15} strokeWidth={2}/>) : (<ArrowLeft size={15} strokeWidth={2}/>)}
									{loginText.backToHome}
								</Link>
							</div>
							<div className="mt-6 sm:mt-8 lg:mt-6">
								<h1 className="text-[#173C32] font-bold text-3xl sm:text-4xl lg:text-3xl tracking-tight">{type === "register" ? loginText.createAccount : loginText.welcomeBack}</h1>
								<p className="font-light text-sm sm:text-base lg:text-sm text-[#6B756D] mt-1.5">{type === "register" ? loginText.subtitle : loginText.signInDescription}</p>
							</div>
							<div className="mt-6 sm:mt-8 lg:mt-6">
								<button className="w-full h-12 sm:h-13.5 lg:h-11 text-sm sm:text-base lg:text-sm font-semibold border border-[#D9DCD5] rounded-[10px] flex items-center justify-center gap-2.5 hover:bg-[#F7F8F3] cursor-pointer focus-visible:outline-offset-4 focus-visible:outline-[#245f51]"
										onClick={() => window.open(`/api/auth/google?lang=${lang}`, "_self")}>
									<Image
    									src="/images/google-logo.png"
    									alt="Google"
    									width={18}
    									height={18}
									/>
									{loginText.continueWithGoogle}
								</button>
							</div>
							<div className="mt-6 sm:mt-8 lg:mt-6 flex items-center gap-3 w-full">
								<div className="flex-1 h-px bg-[#E5E7EB]"/>
								<span className="text-xs sm:text-sm lg:text-xs text-[#6B756D] font-normal whitespace-nowrap">{loginText.orContinueWithEmail}</span>
								<div className="flex-1 h-px bg-[#E5E7EB]"/>
							</div>
							<form onSubmit={handleSubmit}>
								<div className="mt-6 sm:mt-8 lg:mt-6">
									<p className="text-[#173C32] text-sm sm:text-base lg:text-sm font-semibold">{loginText.emailAddress}</p>
									{serverError && (
										<p className="text-xs sm:text-sm text-[#B36B6B] mt-4">
											{serverError}
										</p>
									)}
									<input 
										placeholder={loginText.emailPlaceholder} type="email" 
										className="mt-2.5 w-full h-12 sm:h-13.5 lg:h-11 border-[#8d948f] border-[0.8px] rounded-lg text-sm sm:text-base lg:text-sm ps-4 pe-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] cursor-text"
    									value={email}
    									onChange={(e) => setEmail(e.target.value)}
									/>
								</div>
								<div className="mt-5 sm:mt-7 lg:mt-5">
									<div className="flex justify-between items-center">
										<p className="text-[#173C32] text-sm sm:text-base lg:text-sm font-semibold">{loginText.password}</p>
										{type === "signin" && 
											<Link className="text-[#205246] text-sm sm:text-base lg:text-sm font-semibold hover:underline cursor-pointer"  href={`/${lang}/${"forgot-password"}`}>
												{loginText.forgotPassword}
											</Link>
										}
									</div>
									<div className="relative w-full">
										<input
											type={showPassword ? "text" : "password"}
											value={password}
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
									{type === "register" &&
										<p className="font-light text-xs sm:text-sm lg:text-xs text-[#6B756D] mt-1.5">{loginText.passwordHint}</p>
									}
								</div>
								{type === "register" && (
									<div className="mt-5 sm:mt-7 lg:mt-5">
										<p className="text-[#173C32] text-sm sm:text-base lg:text-sm font-semibold">{loginText.confirmPassword}</p>
										<div className="relative w-full">
											<input 
												type={showPassword ? "text" : "password"}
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
								)}
								<div className="mt-7 sm:mt-9 lg:mt-7">
									<button 
										type="submit"
										disabled={isLoading}
										className="w-full h-12 sm:h-13.5 lg:h-11 text-sm sm:text-base lg:text-sm font-semibold border border-[#D9DCD5] rounded-[10px] flex items-center justify-center gap-2 bg-[#173C32] hover:bg-green-900 text-white cursor-pointer focus-visible:outline-offset-3 focus-visible:outline-[#245f51]">
										{isLoading ? type === "register" ? "Creating account..." : "Signing in..." : type === "register" ? loginText.createAccountButton : loginText.signInButton}
										{lang === "ar" ? (<ArrowLeft size={15} strokeWidth={2}/>) : (<ArrowRight size={15} strokeWidth={2}/>)}
									</button>
								</div>
							</form>
							<div className={`mt-6 sm:mt-8 lg:mt-6 w-full flex justify-center items-center ${lang === "ar" ? "gap-2" : "gap-0"}`}>
								<p className="text-sm sm:text-base lg:text-sm font-normal text-[#6B756D]">{type === "register" ? loginText.alreadyHaveAccount : loginText.newAccount}</p>
								<Link className="text-sm sm:text-base lg:text-sm text-[#194b3f] font-bold pl-1.5 hover:underline cursor-pointer" href={`/${lang}/${type === "register" ? "login" : "register"}`}>		
									{type === "register" ? loginText.signIn : loginText.Register}
								</Link>
							</div>
						</div>
					</section>
				</div>
			</main>
		</div>
	);
}
