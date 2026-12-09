"use client";

import Header from "@/components/register/header";
import { useLanguage } from "@/lib/langs/language-provider";
import { useState, type FormEvent } from "react";
import { House, Eye, ArrowLeft, ArrowRight, EyeOff } from "lucide-react";
import Image from "next/image";

export default function Login()
{
	const [password, setPassword] = useState("");
	const [passwordError, setPasswordError] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [confirmPassword, setConfirmPassword] = useState("");
	const [confirmPasswordError, setConfirmPasswordError] = useState("");
	const [email, setEmail] = useState("");
	const [emailError, setEmailError] = useState("");
	function validEmail()
	{
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
		{
        	setEmailError(loginText.emailError);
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
		const isValidEmail = validEmail();
		const isValidPassword = validPassword();
		const isValidConfirmPassword = validConfirmPassword();
		if (isValidEmail && isValidPassword && isValidConfirmPassword)
			return true;
		return false;
	}
	function handleSubmit(e: FormEvent<HTMLFormElement>)
	{
		e.preventDefault();
		const isValid = validForm();
    	if (!isValid)
    	    return;
    	console.log("Form is valid!");
	}
	const { lang, t } = useLanguage();
	const loginText = t.auth;
	return (
		<div className="h-screen flex flex-col">
			<Header lang={lang} />
			<main className="flex-1 flex justify-center items-center bg-[#F7F8F3]">
				<div className="w-full max-w-181.25 h-fit grid grid-cols-1 md:grid-cols-2 overflow-hidden rounded-2xl border border-[#D9DCD5] bg-white shadow-sm">
					<section className="relative h-full w-full overflow-hidden">
						<Image
    						src="/images/residential-hero.webp"
    						alt="residence_img"
    						fill
    						className="object-cover"
						/>
						<div className="absolute inset-0 bg-linear-to-t from-[#173c32]"/>
						<div className="absolute text-white bottom-7.5 left-8 right-8">
							<House size={30} strokeWidth={1.7} className="mb-4 border border-white/20 rounded-[10px] p-1.5 bg-white/10" />
							<h1 className="font-bold text-2xl">{loginText.heroTitle}<br/>{loginText.restheroTitle}</h1>
							<div className="w-10 h-0.75 bg-[#d69a7e] my-4" />
							<p className="text-[10px] text-white/80">
								{loginText.heroDescription}<br/>{loginText.restheroDescription}
							</p>
						</div>
					</section>
					<section className="flex flex-col -mt-3 pb-9">
						<div className="ms-8 mt-8 text-[#6B756D]">
							<button className="flex gap-2 text-[10px] font-semibold items-center cursor-pointer hover:text-[#173C32]">
								{lang === "ar" ? (<ArrowRight size={12} strokeWidth={2}/>) : (<ArrowLeft size={12} strokeWidth={2}/>)}
								{loginText.backToHome}
							</button>
						</div>
						<div className="ms-8 mt-4">
							<h1 className="text-[#173C32] font-bold text-2xl">{loginText.createAccount}</h1>
							<p className="font-light text-[10px] mt-1">{loginText.subtitle}</p>
						</div>
						<div className="ms-8 mt-4">
							<button className="w-[90%] h-8 text-[10px] font-semibold border border-[#D9DCD5] rounded-[10px] flex items-center justify-center gap-2 hover:bg-[#F7F8F3] cursor-pointer">
								<Image
    								src="/images/google-logo.png"
    								alt="Google"
    								width={16}
    								height={16}
								/>
								{loginText.continueWithGoogle}
							</button>
						</div>
						<div className="ms-8 mt-5 flex gap-3">
							<div className="w-25 h-px bg-[#E5E7EB]"/>
							<span className="text-[8px] text-[#6B756D] font-semibold -mt-1.5">{loginText.orContinueWithEmail}</span>
							<div className="w-22.5 h-px bg-[#E5E7EB]"/>
						</div>
							<form onSubmit={handleSubmit}>
							<div className="ms-8 mt-5">
								<p className="text-[#173C32] text-[10px] font-semibold">{loginText.emailAddress}</p>
								<input 
							
							placeholder={loginText.emailPlaceholder} type="email" 
									className="mt-2 w-[90%] h-8  border-[#8d948f] border-[0.8px] rounded-lg text-[10px] ps-3 pe-3 focus:outline-none focus:ring-[#1c4c3f] focus:ring-1 cursor-text"
    								value={email}
    								onChange={(e) => setEmail(e.target.value)}
								/>
								{emailError && (
    									<p className="text-[9px] text-[#B36B6B] mt-1">
    									    {emailError}
    									</p>
								)}
							</div>
							<div className="ms-8 mt-5">
								<p className="text-[#173C32] text-[10px] font-semibold">{loginText.password}</p>
								<div className="relative">
									<input
										type={showPassword ? "text" : "password"}
										value={password}
										className="mt-2 w-[90%] h-8 border-[#8d948f] border-[0.8px] rounded-lg text-[10px] pl-3 focus:outline-none focus:ring-[#1c4c3f] focus:ring-1 cursor-text"
										onChange={(e) => setPassword(e.target.value)}
									/>
									<button
										type="button"
										className="absolute end-8.5 top-3.25 -translate-y-1 text-[#6B756D] cursor-pointer hover:bg-[#F7F8F3] p-2 rounded-md transition-colors"
										onClick={() => setShowPassword(!showPassword)}>
										{showPassword ? (<EyeOff size={14} strokeWidth={2} />) : (<Eye size={14} strokeWidth={2} />)}
									</button>					
								</div>
								{passwordError && (
    									<p className="text-[9px] text-[#B36B6B] mt-1">
    									    {passwordError}
    									</p>
								)}
								<p className="font-light text-[8px] mt-1">{loginText.passwordHint}<br/>{loginText.restpasswordHint}</p>
							</div>
							<div className="ms-8 mt-5">
								<p className="text-[#173C32] text-[10px] font-semibold">{loginText.confirmPassword}</p>
								<div className="relative">
									<input 
										type={showPassword ? "text" : "password"}
										className="mt-2 w-[90%] h-8 border-[#8d948f] border-[0.8px] rounded-lg text-[10px] pl-3 focus:outline-none focus:ring-[#1c4c3f] focus:ring-1 cursor-text"
										value={confirmPassword}
										onChange={(e) => setConfirmPassword(e.target.value)}
									/>
								</div>
								{confirmPasswordError && (
    									<p className="text-[9px] text-[#B36B6B] mt-1">
    									    {confirmPasswordError}
    									</p>
								)}
							</div>
							<div className="ms-8 mt-5">
								<button 
									type="submit"
									className="w-[90%] h-8 text-[10px] -mt-2.5 font-semibold border border-[#D9DCD5] rounded-[10px] flex items-center justify-center gap-2 bg-[#173C32] hover:bg-green-900 text-white cursor-pointer">
									{loginText.createAccountButton}
									{lang === "ar" ? (<ArrowLeft size={12} strokeWidth={2}/>) : (<ArrowRight size={12} strokeWidth={2}/>)}
								</button>
							</div>
						</form>
						<div className={`ms-8 mt-2 w-[90%] flex justify-center items-center ${lang === "ar" ? "gap-2" : "gap-0"}`}>
							<p className="text-[9px] font-normal text-[#6B756D]">{loginText.alreadyHaveAccount}</p>
							<button className="text-[9px] text-[#194b3f] font-bold pl-1 hover:underline cursor-pointer">		
								{loginText.signIn}
							</button>
						</div>
					</section>
				</div>
			</main>
		</div>
	);
}
