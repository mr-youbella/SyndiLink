"use client";

import Header from "@/components/header/header";
import { useLanguage } from "@/lib/langs/language-provider";
import { House, ArrowLeft, ArrowRight, Mail } from "lucide-react";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function VerifyEmail()
{
	const { lang, t } = useLanguage();
	const loginText = t.auth;
	const email = t.verifyEmail;
	const [code, setCode] = useState(["", "", "", "", "", ""]);
	const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
	const router = useRouter();
	const [errorMessage, setErrorMessage] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [userEmail] = useState(() => {
		if (typeof window === "undefined")
			return "";

   		return sessionStorage.getItem("verificationEmail") ?? "";
	});

	function handleCodeChange(value: string, index: number)
	{
    	if (!/^\d?$/.test(value))
    		return;
    	const newCode = [...code];
    	newCode[index] = value;
    	setCode(newCode);
    	if (value && index < 5)
        	inputRefs.current[index + 1]?.focus();
	}
	function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>, index: number)
	{
   		if (e.key === "Backspace")
		{
        	e.preventDefault();
        	const newCode = [...code];
        	if (code[index])
			{
            	newCode[index] = "";
            	setCode(newCode);
        	}
       		else if (index > 0)
			{
            	newCode[index - 1] = "";
            	setCode(newCode);
            	inputRefs.current[index - 1]?.focus();
        	}
    	}
	}
	function handlePaste(e: React.ClipboardEvent<HTMLInputElement>, index: number)
	{
   		e.preventDefault();
   		const pastedValue = e.clipboardData
        .getData("text")
        .replace(/\D/g, "")
        .slice(0, 6 - index);
    	if (!pastedValue)
			return;
    	const newCode = [...code];
    	for (let i = 0; i < pastedValue.length; i++)
		{
        	newCode[index + i] = pastedValue[i];
    	}
    	setCode(newCode);
    	const nextIndex = Math.min(index + pastedValue.length, 5);
    	inputRefs.current[nextIndex]?.focus();
	}
	async function handleVerify(e: React. SubmitEvent<HTMLFormElement>)
	{
		e.preventDefault();
		setErrorMessage("");
		const verificationCode = code.join("");
		if (!userEmail) {
			setErrorMessage("Email address is missing. Please register again.");
			return ;
		}
		if (verificationCode.length !== 6) {
			setErrorMessage("Please enter the complete 6-digit code.");
			return ;
		}
    	setIsLoading(true);
		try {
			const response = await fetch("/api/auth/verify-email", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					email: userEmail,
					code: verificationCode,
				}),
			});
			const data = await response.json();
			console.log("Verify email status:", response.status);
			console.log("Verify email response:", data);
			if (!response.ok) {
				setErrorMessage(data.message || "Verification failed.");
				return ;
			}
			router.push(`/${lang}/login`);
		}
		catch (error) {
			console.error("Verification request failed:", error);
    		setErrorMessage("Something went wrong. Please try again.");
		}
		finally {
    		setIsLoading(false);
		}
	}
	const [secondsLeft, setSecondsLeft] = useState(0);
	const [timerReady, setTimerReady] = useState(false);
	useEffect(() => {
    	const timer = setTimeout(() => {
        const expirationTime = Number(localStorage.getItem("resendExpiration"));
        if (expirationTime)
			{
            	const remaining = Math.max(0, Math.ceil((expirationTime - Date.now()) / 1000));
            	setSecondsLeft(remaining);
        	}
        	setTimerReady(true);
    	}, 0);
    	return () => clearTimeout(timer);
	}, []);

	useEffect(() => {
    	if (!timerReady)
			return;
    	if (secondsLeft === 0)
		{
        	localStorage.removeItem("resendExpiration");
        	return;
    	}

    	const timer = setTimeout(() => {
        	setSecondsLeft((prev) => prev - 1);
    	}, 1000);
    	return () => clearTimeout(timer);
	}, [secondsLeft, timerReady]);
	async function handleResendCode()
	{
		if (secondsLeft > 0 || !userEmail)
			return;
		try {
			const response = await fetch("/api/auth/resend-verification", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					email: userEmail,
				}),
			});
			const data = await response.json();
			if (!response.ok) {
				console.log(data.message);
				return;
			}
			const expirationTime = Date.now() + 60 * 1000;
			localStorage.setItem("resendExpiration", expirationTime.toString());
			setSecondsLeft(60);

			console.log(data.message);
		}
		catch (error) {
			console.error("Resend request failed:", error);
		}
	}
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
							<div className="w-full">
								<Mail size={20} strokeWidth={1.5} className="text-[#206956] bg-[#a0b8ae68] mb-5 w-18.75 h-18.75 rounded-xl p-2" />
								<h1 className="font-bold text-3xl text-[#173c32]">{email.title}</h1>
								<p className="text-base sm:text-sm text-[#6B756D] font-normal mt-1.5">{email.description}</p>
								<h2 className="font-bold text-[20px] text-[#173c32]">{userEmail || email.emailExample}</h2>
								<p className="text-base sm:text-sm text-[#6B756D] font-normal mt-1.5">{email.instruction}</p>
							</div>
							<form onSubmit={handleVerify}>
								<div className="w-full">
									<h3 className="font-bold text-base mt-1 mb-1 text-[#173c32]">{email.verificationCode}</h3>
									<div className="flex gap-3 justify-between" dir="ltr">
        								{code.map((digit, index) => (
        							 	   <input
        							    	    key={index}
        							    	    ref={(el) => {
        							    	        inputRefs.current[index] = el;
        							    	    }}
        							    	    type="text"
        							    	    inputMode="numeric"
        							    	    maxLength={1}
        							    	    value={digit}
        							    	    onChange={(e) => handleCodeChange(e.target.value, index)}
												onKeyDown={(e) => handleKeyDown(e, index)}
												onPaste={(e) => handlePaste(e, index)}
        							    	    className="w-full min-w-0 aspect-square max-w-16 rounded-xl border border-[#D9DCD5] text-center text-xl font-semibold focus-visible:outline-offset-3 focus-visible:outline-[#245f51]"
        							    	/>
        								))}
    								</div>
									{errorMessage && (
										<p className="mt-2 text-sm text-[#B36B6B]">
											{errorMessage}
										</p>
									)}
								</div>
								<div className="mt-7 sm:mt-9 lg:mt-7">
									<button type="submit" disabled={isLoading}
											className="w-full h-12 sm:h-13.5 lg:h-11 text-sm sm:text-base lg:text-sm font-semibold border border-[#D9DCD5] rounded-[10px] flex items-center justify-center gap-2 bg-[#173C32] hover:bg-green-900 text-white cursor-pointer focus-visible:outline-offset-3 focus-visible:outline-[#245f51]">
   										{isLoading ? "Verifying..." : email.verifyButton}
									</button>
								</div>
								<div className="mt-5 flex justify-center items-center gap-1 text-sm">
    								<span className="text-[#6B756D]">
        								{email.noCode}
    								</span>
    								<button
    								    type="button"
    								    onClick={handleResendCode}
    								    disabled={secondsLeft > 0}
    								    className="font-semibold text-[#194b3f] disabled:text-[#9CA39D] hover:underline cursor-pointer disabled:cursor-not-allowed ">
    								    {secondsLeft > 0 ? `${email.resendCode} (${secondsLeft}s)` : email.resendCode}
    								</button>
								</div>
							</form>
							<div className={`mt-6 sm:mt-8 lg:mt-6 w-full flex justify-center items-center ${lang === "ar" ? "gap-2" : "gap-0"}`}>
								<Link className="flex gap-2 text-sm sm:text-base lg:text-sm text-[#194b3f] font-bold items-center hover:underline cursor-pointer" href={`/${lang}/${"login"}`}>	
									{lang === "ar" ? (<ArrowRight size={15} strokeWidth={2}/>) : (<ArrowLeft size={15} strokeWidth={2}/>)}	
									{email.backToSignIn}
								</Link>
							</div>
						</div>
					</section>
				</div>
			</main>
		</div>
	);
}
