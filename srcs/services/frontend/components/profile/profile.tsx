"use client";

import { ExploreHeader } from "@/components/explore/explore-header";
import { useLanguage } from "@/lib/langs/language-provider";
import { UserRound, LockKeyhole, Bell, Settings2, Check, Mail, KeyRound, ShieldCheck, Link2, Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import Image from "next/image";
import type { E164Number } from "libphonenumber-js/core";
import "react-phone-number-input/style.css";
import PhoneInput from "react-phone-number-input";
import { initialProfile, createdAt, initialSecurity } from "./mock-data";
import Link from "next/link";

type AccountTypes = "profile" | "security" | "notifications" | "account";

export default function Profile( {type}: {type: AccountTypes})
{
	const { lang, t } = useLanguage();
	const account = t.account;
	
	const [profilePhoto, setProfilePhoto] = useState<string | null>(
		initialProfile.photo || null
	);
	const [photoError, setPhotoError] = useState("");
	const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file)
		{
			if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
				setPhotoError(account.profile.photoError);
				e.target.value = "";
				return;
			}
			setPhotoError("");
			const reader = new FileReader();
			reader.onloadend = () => {
				const photo = reader.result as string;
				setProfilePhoto(photo);
				localStorage.setItem("profilePhoto", photo);
			};
			reader.readAsDataURL(file);
		}
	};
	useEffect(() => {
		const frame = requestAnimationFrame(() => {
			const savedPhoto = localStorage.getItem("profilePhoto");
			if (savedPhoto)
				setProfilePhoto(savedPhoto);
		});
		return () => cancelAnimationFrame(frame); 
	}, []);

	const [firstName, setFirstName] = useState(initialProfile.firstName);
	const [lastName, setLastName] = useState(initialProfile.lastName);
	const [username, setUsername] = useState(initialProfile.username);
	const [phoneNumber, setPhoneNumber] = useState<E164Number | undefined>(
	    initialProfile.phone.replace(/\s/g, "") as E164Number
	);
	const [savedProfile, setSavedProfile] = useState(initialProfile);
	const [email, setEmail] = useState(initialSecurity.email);
	const [google, setGoogle] = useState(initialSecurity.google);
	const [password, setPassword] = useState(initialSecurity.password);
	const [twoFactor, setTwoFactor] = useState(initialSecurity.twoFactor);
	const [savedSecurity, setSavedSecurity] = useState(initialSecurity);
	const hasChanges =
    	firstName !== savedProfile.firstName ||
    	lastName !== savedProfile.lastName ||
    	username !== savedProfile.username ||
    	phoneNumber !== savedProfile.phone.replace(/\s/g, "") ||
   		profilePhoto !== (savedProfile.photo || null) ||

		email !== savedSecurity.email ||
    	google !== savedSecurity.google ||
    	password !== savedSecurity.password ||
   		twoFactor !== savedSecurity.twoFactor;
	const handleSave = () => {
    	const updatedProfile = {
    	    firstName,
    	    lastName,
    	    username,
    	    phone: phoneNumber || "",
    	    photo: profilePhoto || "",
    	};
		const updatedSecurity = {
        	email,
        	google,
        	password,
        	twoFactor,
    	};
    	setSavedProfile(updatedProfile);
		setSavedSecurity(updatedSecurity);
    	console.log("Profile updated:", updatedProfile);
		console.log("Security updated:", updatedSecurity);
	};
	
	const handleCancel = () => {
	    setFirstName(savedProfile.firstName);
	    setLastName(savedProfile.lastName);
	    setUsername(savedProfile.username);
	    setPhoneNumber(savedProfile.phone.replace(/\s/g, "") as E164Number);
	    setProfilePhoto(savedProfile.photo || null);

		setEmail(savedSecurity.email);
    	setGoogle(savedSecurity.google);
    	setPassword(savedSecurity.password);
    	setTwoFactor(savedSecurity.twoFactor);
	};
	const [isChangeEmailOpen, setIsChangeEmailOpen] = useState(false);
	const [newEmail, setNewEmail] = useState("");
	const handleChangeEmailSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    	e.preventDefault();
    	setSavedSecurity(prev => ({
        	...prev,
        	email: newEmail,
        	emailVerified: false,
    	}));
    	setIsChangeEmailOpen(false);
	};
	const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
	const [newPassword, setNewPassword] = useState("");
	const handleChangePasswordSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    	e.preventDefault();
    	setSavedSecurity(prev => ({
        	...prev,
        	password: newEmail,
    	}));
    	setIsChangePasswordOpen(false);
	};
	const [showPassword, setShowPassword] = useState(false);
	return (
		<div className="min-h-screen flex flex-col">
			<ExploreHeader lang={lang} />
			<main className="flex-1 flex justify-center items-start bg-[#F7F8F3] px-3 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-10">
				<div className="w-full max-w-lg sm:max-w-3xl lg:max-w-250">
					 <div className="mb-6">
            			<h1 className="text-[#173C32] font-bold text-2xl">{account.title}</h1>
            			<p className="text-[#6B756D] text-[13px] mt-1">{account.description}</p>
        			</div>
					<div className="flex w-full border-b border-[#E5E7E5] mb-5">
						<Link className={`flex-1 flex items-center justify-center gap-2 py-3 border-b-2 ${type === "profile" ? "border-[#173C32] text-[#173C32]": "border-transparent text-[#6B756D] hover:text-[#173C32]"}`}
							href={`/${lang}/profile`}>
    						<UserRound size={18} strokeWidth={1.5} />
    						<span className="text-sm font-medium">{account.tabs.profile}</span>
						</Link>
						<Link className={`flex-1 flex items-center justify-center gap-2 py-3 border-b-2 ${type === "security" ? "border-[#173C32] text-[#173C32]": "border-transparent text-[#6B756D] hover:text-[#173C32]"}`}
							href={`/${lang}/security`}>
    						<LockKeyhole size={18} strokeWidth={1.5} />
    						<span className="text-sm font-medium">{account.tabs.security}</span>
						</Link>
						<Link className={`flex-1 flex items-center justify-center gap-2 py-3 border-b-2 ${type === "notifications" ? "border-[#173C32] text-[#173C32]": "border-transparent text-[#6B756D] hover:text-[#173C32]"}`}
							href={`/${lang}/notifications`}>
    						<Bell size={18} strokeWidth={1.5} />
    						<span className="text-sm font-medium">{account.tabs.notifications}</span>
						</Link>
						<Link className={`flex-1 flex items-center justify-center gap-2 py-3 border-b-2 ${type === "account" ? "border-[#173C32] text-[#173C32]": "border-transparent text-[#6B756D] hover:text-[#173C32]"}`}
							href={`/${lang}/account`}>
    						<Settings2 size={18} strokeWidth={1.5} />
    						<span className="text-sm font-medium">{account.tabs.account}</span>
						</Link>
					</div>
					<div className="w-full max-w-lg sm:max-w-3xl lg:max-w-250  h-fit sm:min-h-180 lg:min-h-0 overflow-hidden rounded-2xl border border-[#D9DCD5] bg-white shadow-md">
						<section className="flex flex-col sm:justify-center lg:justify-start py-9 sm:py-7 lg:py-12 px-6 sm:px-10 lg:px-12">
							<div className="w-full sm:max-w-lg sm:mx-auto lg:max-w-none">
								{type === "profile" && (
									<>
										<div className="mt-5 sm:mt-7 lg:mt-5">
											<h1 className="font-semibold -mt-10">{account.profile.title}</h1>
											<p className="text-[#6B756D] text-[13px] mt-1">{account.profile.description}</p>
										</div>
										<div className="mt-7 flex gap-4 items-center">
											{profilePhoto ? (<Image src={profilePhoto} alt="Profile photo" width={75} height={75} unoptimized className="mb-5 w-18.75 h-18.75 rounded-[37px] object-cover"/>) : (<UserRound size={10} strokeWidth={1} className="text-[#206956] bg-[#a0b8ae68] mb-5 w-18.75 h-18.75 rounded-[37px] p-2"/>)}
											<div className="flex flex-col justify-between py-1">
												<h2 className="font-extrabold">{account.profile.profilePicture}</h2>
												<p className="font-light text-sm sm:text-base lg:text-sm text-[#6B756D]">{account.profile.photoHint}</p>
												<input type="file" accept="image/jpeg,image/png,image/webp" id="profilePhoto" className="hidden" onChange={handlePhotoChange}/>
												<label htmlFor="profilePhoto" className="w-fit cursor-pointer rounded-lg border border-[#245f51] px-4 py-2 text-sm font-semibold text-[#245f51] hover:bg-[#F7F8F3] mt-2">{account.profile.uploadPhoto}</label>
											</div>
											
										</div>
										{photoError && (<p className="text-red-600 text-xs mt-1">{photoError}</p>)}
										<div className="flex w-full border-b border-[#E5E7E5] mt-5"></div>
										<form>
											<div className="w-full mt-2 flex gap-4">
												<div className="w-1/2">
													<p className="text-[#173C32] text-sm sm:text-base lg:text-sm font-bold">{account.profile.firstName}</p>
													<input
														type="text"
														value={firstName} onChange={(e) => setFirstName(e.target.value)}
														className="mt-2.5 w-full h-12 sm:h-13.5 lg:h-11 border-[#8d948f] border-[0.8px] rounded-lg text-sm sm:text-base lg:text-sm ps-4 pe-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] cursor-text"
													/>
												</div>
												<div className="w-1/2">
													<p className="text-[#173C32] text-sm sm:text-base lg:text-sm font-bold">{account.profile.lastName}</p>
													<input
														type="text"
														value={lastName} onChange={(e) => setLastName(e.target.value)}
														className="mt-2.5 w-full h-12 sm:h-13.5 lg:h-11 border-[#8d948f] border-[0.8px] rounded-lg text-sm sm:text-base lg:text-sm ps-4 pe-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] cursor-text"
													/>
												</div>
											</div>
											<div className="w-full mt-2 flex gap-4">
												<div className="w-1/2">
													<p className="text-[#173C32] text-sm sm:text-base lg:text-sm font-bold">{account.profile.username}</p>
													<input
														type="text"
														value={username} onChange={(e) => setUsername(e.target.value)}
														className="mt-2.5 w-full h-12 sm:h-13.5 lg:h-11 border-[#8d948f] border-[0.8px] rounded-lg text-sm sm:text-base lg:text-sm ps-4 pe-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] cursor-text"
													/>
												</div>
												<div className="w-1/2">
													<p className="text-[#173C32] text-sm sm:text-base lg:text-sm font-bold">{account.profile.phoneNumber}<span className="font-light text-sm sm:text-base lg:text-sm text-[#6B756D]"> {account.profile.optional}</span></p>
													<div dir="ltr" className="mt-2.5 w-full h-12 sm:h-13.5 lg:h-11 border border-[#8d948f] rounded-lg focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#245f51]">
    													<PhoneInput
        													international
        													withCountryCallingCode
        													defaultCountry="MA"
        													value={phoneNumber}
        													onChange={setPhoneNumber}
        													className="phone-input w-full h-full"/>
													</div>
												</div>
											</div>
										</form>
										<div className="w-full mt-7 rounded-xl bg-[#F7F8F3] px-4 py-4">
											<p className="text-xs font-semibold text-[#6B756D]">{account.profile.memberSince}</p>
    										<p className="mt-1 text-sm font-semibold text-[#173C32]">
											{new Intl.DateTimeFormat(
        										lang === "fr" ? "fr-FR" : lang === "ar" ? "ar-MA" : "en-US",
        										{
        										    year: "numeric",
        										    month: "long",
        										    day: "numeric",
        										}
    										).format(new Date(createdAt))}	
											</p>
										</div>
										<div  className="w-full mt-6 pt-5 border-t border-[#E5E7E5] flex justify-end gap-3">
    										<button type="button" onClick={handleCancel} className="h-11 px-5 rounded-lg border border-[#D9DCD5] text-sm font-semibold text-[#6B756D] hover:bg-[#F7F8F3] cursor-pointer">
    											{account.profile.cancelButtom}
    										</button>
    										<button type="submit" onClick={handleSave}
												className={`h-11 px-5 rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer transition-colors ${hasChanges ? "bg-[#173C32] text-white hover:bg-[#245f51]"
        											: "bg-[#DCE5DF] text-[#52665B] hover:bg-[#CFDCD3]"}`}>
												<Check />
    										    {account.profile.saveButtom}
    										</button>
										</div>
									</>
								)}
								{type === "security" &&(
									<>
										<div className="mt-5 sm:mt-7 lg:mt-5">
											<div className="flex gap-2">
												<Mail size={40} strokeWidth={1.7} className="text-[#1b4b3e] -mt-12"/>
												<div className="w-full -mt-10">
													<p className="font-semibold">{account.security.emailAddress}</p>
													<p className="text-xs font-semilight text-[#6B756D] mt-2.5">{account.security.emailDescription}</p>
													<p className="font-semibold text-[13px] mt-3">{savedSecurity.email}</p>
													{savedSecurity.email ? (<p className="w-fit rounded-lg bg-[#F0F4EF] px-2.5 py-1 text-xs font-semibold text-[#386451] mt-2.5">{account.security.emailVerified}</p>) : (<p className="w-fit rounded-lg bg-[#F4F0F0] px-2.5 py-1 text-xs font-semibold text-red-700 mt-2.5">{account.security.emailNotVerified}</p>)}
												</div>
												<div className="w-full flex justify-end">
													<button type="button" onClick={() => {setNewEmail("");setIsChangeEmailOpen(true);}} className="h-11 px-5 rounded-lg border border-[#D9DCD5] text-sm font-semibold text-[#1b4b3e] hover:bg-[#F7F8F3] cursor-pointer justify-start -mt-10">
														{account.security.changeEmail}
													</button>
												</div>
											</div>
										</div>
										<div className="flex w-full border-b border-[#E5E7E5] mt-5"></div>
										<div className="mt-5 sm:mt-7 lg:mt-5">
											<div className="flex gap-2">
												<KeyRound size={40} strokeWidth={1.7} className="text-[#1b4b3e] -mt-1"/>
												<div className="w-full">
													<p className="font-semibold">{account.security.passwordTitle}</p>
													<p className="text-xs font-semilight text-[#6B756D] mt-2.5">{account.security.passwordDescription}</p>
													{savedSecurity.password ? (<p className="w-fit rounded-lg bg-[#F0F4EF] px-2.5 py-1 text-xs font-semibold text-[#386451] mt-2.5">{account.security.passwordSet}</p>) : (<p className="w-fit rounded-lg bg-[#F4F0F0] px-2.5 py-1 text-xs font-semibold text-red-700 mt-2.5">{account.security.noPasswordSet}</p>)}
												</div>
												<div className="w-full flex justify-end">
													{savedSecurity.password ? 
														(<button onClick={() => {setNewPassword("");setIsChangePasswordOpen(true);}} type="button" className="h-11 px-5 rounded-lg border border-[#D9DCD5] text-sm font-semibold text-[#1b4b3e] hover:bg-[#F7F8F3] cursor-pointer justify-start">
															{account.security.changePassword}
														</button>)	:
														(<button className="h-11 px-5 rounded-lg border border-[#D9DCD5] text-sm font-semibold text-[#1b4b3e] hover:bg-[#F7F8F3] cursor-pointer justify-start ">
															{account.security.addPassword}
														</button>)}
													
												</div>
											</div>
										</div>
										<div className="flex w-full border-b border-[#E5E7E5] mt-5"></div>
										<div className="mt-5 sm:mt-7 lg:mt-5">
											<div className="flex gap-2">
												<ShieldCheck size={40} strokeWidth={1.7} className="text-[#1b4b3e] -mt-1"/>
												<div className="w-full">
													<p className="font-semibold">{account.security.twoFactorTitle}</p>
													<p className="text-xs font-semilight text-[#6B756D] mt-2.5">{account.security.twoFactorDescription}</p>
													{savedSecurity.twoFactor ? (<p className="w-fit rounded-lg bg-[#F0F4EF] px-2.5 py-1 text-xs font-semibold text-[#386451] mt-2.5">{account.security.enabled}</p>) : (<p className="w-fit rounded-lg bg-[#F4F0F0] px-2.5 py-1 text-xs font-semibold text-red-700 mt-2.5">{account.security.disabled}</p>)}
												</div>
												<div className="w-full flex justify-end">
													{savedSecurity.twoFactor ?
														(<button className="h-11 px-5 rounded-lg border border-[#D9DCD5] text-sm font-semibold text-[#1b4b3e] hover:bg-[#F7F8F3] cursor-pointer justify-start ">
															{account.security.enable2FA}
														</button>) :
														(<button className="h-11 px-5 rounded-lg border border-[#D9DCD5] text-sm font-semibold text-[#1b4b3e] hover:bg-[#F7F8F3] cursor-pointer justify-start ">
															{account.security.disable2FA}
														</button>) 
													}
												</div>
											</div>
										</div>
										<div className="flex w-full border-b border-[#E5E7E5] mt-5"></div>
										<div className="mt-5 sm:mt-7 lg:mt-5">
											<div className="flex gap-2">
															<Link2 size={40} strokeWidth={1.7} className="text-[#1b4b3e] -mt-1"/>
												<div className="w-full">
													<p className="font-semibold">{account.security.connectedAccounts}</p>
													<p className="text-xs font-semilight text-[#6B756D] mt-2.5">{account.security.connectedAccountsDescription}</p>
													<div className="flex gap-2">
														<p className="font-semibold text-sm mt-3">{account.security.google}</p>
														{savedSecurity.google ? (<p className="w-fit rounded-lg bg-[#F0F4EF] px-2.5 py-1 text-xs font-semibold text-[#386451] mt-2.5">{account.security.googleConnected}</p>) : (<p className="w-fit rounded-lg bg-[#F4F0F0] px-2.5 py-1 text-xs font-semibold text-red-700 mt-2.5">{account.security.googleDisconnected}</p>)}
													</div>
												</div>
												<div className="w-full flex justify-end">
													{savedSecurity.google ?
														(<button className="h-11 px-5 rounded-lg border border-[#D9DCD5] text-sm font-semibold text-[#1b4b3e] hover:bg-[#F7F8F3] cursor-pointer justify-start ">
															{account.security.disconnectGoogle}
														</button>) :
														(<button className="h-11 px-5 rounded-lg border border-[#D9DCD5] text-sm font-semibold text-[#1b4b3e] hover:bg-[#F7F8F3] cursor-pointer justify-start ">
															{account.security.connectGoogle}
														</button>)}
												</div>
											</div>
										</div>
									</>
								)}
								{type === "security" && isChangeEmailOpen && (
									 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
        								<div className="w-full max-w-xl rounded-2xl bg-white p-6 sm:p-10 shadow-xl">
											<form onSubmit={handleChangeEmailSubmit}>
												<div className="mb-6">
                									<h1 className="font-bold text-lg mb-5">{account.security.changeEmail}</h1>
													<p className="text-xs font-semilight text-[#6B756D] mb-5">{account.security.emailDescription}</p>
													<label className="font-semibold text-sm ">New email address</label>
													<input 
														type="email"
														value={newEmail}
                    									onChange={(e) => setNewEmail(e.target.value)}
                    									required
														className="mt-2.5 w-full h-12 sm:h-13.5 lg:h-11 border-[#8d948f] border-[0.8px] rounded-lg text-sm sm:text-base lg:text-sm ps-4 pe-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] cursor-text"
													/>
													<div  className="w-full mt-6 flex justify-end gap-3">
    													<button type="button" onClick={() => setIsChangeEmailOpen(false)} className="h-11 px-5 rounded-lg border border-[#245f51] text-sm font-semibold text-[#6B756D] hover:bg-[#F7F8F3] cursor-pointer">
    														{account.profile.cancelButtom}
    													</button>
    													<button type="submit" className="bg-[#143b32] text-white hover:bg-[#143b32e3] cursor-pointer rounded-lg border h-11 px-5 ">
    											    		{account.security.continueButton}
    													</button>
													</div>
												</div>
											</form>
										</div>
									</div>
								)}
								{type === "security" && isChangePasswordOpen && (
									 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
        								<div className="w-full max-w-xl rounded-2xl bg-white p-6 sm:p-10 shadow-xl">
											<form onSubmit={handleChangePasswordSubmit}>
												<div className="mb-6">
                									<h1 className="font-bold text-lg mb-5">Change password</h1>
													<p className="text-xs font-semilight text-[#6B756D] mb-5">Choose a strong password that you don`t use elsewhere.</p>
													<label className="font-semibold text-sm ">Current password</label>
													<div className="relative w-full mb-2">
														<input
															type={showPassword ? "text" : "password"}
															value={newEmail}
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
													<label className="font-semibold text-sm">New password</label>
													<div className="relative w-full">
														<input
															type={showPassword ? "text" : "password"}
															value={newEmail}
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
													<p className="text-xs font-semilight text-[#6B756D] mt-2 mb-2">At least 8 characters, one uppercase letter, and one symbol.</p>
													<label className="font-semibold text-sm">Confirm new password</label>
													<div className="relative w-full">
														<input
															type={showPassword ? "text" : "password"}
															value={newPassword}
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
													<div  className="w-full mt-6 flex justify-end gap-3">
    													<button type="button" onClick={() => setIsChangePasswordOpen(false)} className="h-11 px-5 rounded-lg border border-[#245f51] text-sm font-semibold text-[#6B756D] hover:bg-[#F7F8F3] cursor-pointer">
    														{account.profile.cancelButtom}
    													</button>
    													<button type="submit" className="bg-[#143b32] text-white hover:bg-[#143b32e3] cursor-pointer rounded-lg border h-11 px-5 ">
    											    		Save changes
    													</button>
													</div>
												</div>
											</form>
										</div>
									</div>
								)}
							</div>
						</section>
					</div>
					<p className="text-[#6B756D] text-[12px] mt-1">{account.accountDetailsNote}</p>
				</div>
			</main>
		</div>
	);
}

													