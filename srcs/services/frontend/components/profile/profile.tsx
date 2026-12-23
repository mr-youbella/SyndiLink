"use client";

import { ExploreHeader } from "@/components/explore/explore-header";
import { useLanguage } from "@/lib/langs/language-provider";
import { UserRound, LockKeyhole, Bell, Settings2, Check, Mail, KeyRound, ShieldCheck, Link2, Eye, EyeOff, CircleExclamationPoint, CircleCheck, Trash2, ShieldExclamationPoint } from "lucide-react";
import { useEffect, useState } from "react";
import Image from "next/image";
import type { E164Number } from "libphonenumber-js/core";
import "react-phone-number-input/style.css";
import PhoneInput from "react-phone-number-input";
import { initialProfile, createdAt, initialSecurity, membershipScenarios } from "./mock-data";

type AccountTypes = "profile" | "security" | "notifications" | "account";

export default function Profile()
{
	const { lang, t, setLang } = useLanguage();
	const account = t.account;

	const [activeTab, setActiveTab] = useState<AccountTypes>("profile");
	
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
	const [currentPassword, setCurrentPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmNewPassword, setConfirmNewPassword] = useState("");

	const [showCurrentPassword, setShowCurrentPassword] = useState(false);
	const [showNewPassword, setShowNewPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	
	const [currentPasswordError, setCurrentPasswordError] = useState("");
	const [newPasswordError, setNewPasswordError] = useState("");
	const [confirmPasswordError, setConfirmPasswordError] = useState("");
	
	const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
	const [isAddPasswordOpen, setIsAddPasswordOpen] = useState(false);
	const [isDisconnectGoogleOpen, setIsDisconnectGoogleOpen] = useState(false);
	const [isConnectGoogleOpen, setIsConnectGoogleOpen] = useState(false);

	const handleChangePasswordSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    	e.preventDefault();
		setCurrentPasswordError("");
		setNewPasswordError("");
		setConfirmPasswordError("");
   		if (isChangePasswordOpen && !currentPassword) {
    	    setCurrentPasswordError(account.security.enterCurrentPassword);
    		return;
    	}
		if (!newPassword) {
    		setNewPasswordError(account.security.enterNewPassword);
    		return;
		}
		if (!confirmNewPassword) {
    		setConfirmPasswordError(account.security.confirmPassword);
    		return;
		}
		if (isChangePasswordOpen && (currentPassword !== savedSecurity.password)) {
        	setCurrentPasswordError(account.security.incorrectCurrentPassword);
        	return;
    	}
    	const passwordRegex = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/;
    	if (!passwordRegex.test(newPassword)) {
			setNewPasswordError(account.security.passwordRequirementsError);
    	    return;
    	}
    	if (newPassword !== confirmNewPassword) {
			setConfirmPasswordError(account.security.passwordMismatch);
    	    return;
    	}
    	setSavedSecurity(prev => ({
    	    ...prev,
    	    password: newPassword,
    	}));
		setPassword(newPassword);
    	setIsChangePasswordOpen(false);
		setIsAddPasswordOpen(false);
    	setCurrentPassword("");
    	setNewPassword("");
    	setConfirmNewPassword("");
	};

	const [notificationSettings, setNotificationSettings] = useState({
    	inApp: true,
    	browser: true,
    	email: true,
    	sounds: true,
	});

	const [isDeleteAccountOpen, setIsDeleteAccountOpen] = useState(false);
	const blockedMemberships = membershipScenarios.blocked.filter(
    	(membership) =>
        	(membership.role === "owner" || membership.role === "syndic") &&
        	membership.otherManagers === 0
	);
	const [deletePassword, setDeletePassword] = useState("");
	const [showDeletePassword, setShowDeletePassword] = useState(false);
	const [deletePasswordError, setDeletePasswordError] = useState("");
	const handleDeleteAccount = () => {
    	if (blockedMemberships.length > 0) return;
    	if (deletePassword !== initialSecurity.password) {
    	    setDeletePasswordError(account.account.incorrectDeletePassword);
    	    return;
    	}
    	setDeletePasswordError("");
    	setDeletePassword("");
    	setShowDeletePassword(false);
    	setIsDeleteAccountOpen(false);
    	console.log("Account deletion simulated");
	};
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
						<button className={`flex-1 flex items-center justify-center gap-2 py-3 border-b-2 cursor-pointer ${activeTab === "profile" ? "border-[#173C32] text-[#173C32]" : "border-transparent text-[#6B756D] hover:text-[#173C32]"}`}
							type="button" onClick={() => setActiveTab("profile")}>
    						<UserRound size={18} strokeWidth={1.5} />
    						<span className="text-sm font-medium">{account.tabs.profile}</span>
						</button>
						<button type="button" onClick={() => setActiveTab("security")}
   							className={`flex-1 flex items-center justify-center gap-2 py-3 border-b-2 cursor-pointer ${activeTab === "security" ? "border-[#173C32] text-[#173C32]": "border-transparent text-[#6B756D] hover:text-[#173C32]"}`}>
    						<LockKeyhole size={18} strokeWidth={1.5} />
    						<span className="text-sm font-medium">{account.tabs.security}</span>
						</button>
						<button className={`flex-1 flex items-center justify-center gap-2 py-3 border-b-2 cursor-pointer ${activeTab === "notifications" ? "border-[#173C32] text-[#173C32]" : "border-transparent text-[#6B756D] hover:text-[#173C32]"}`}
							type="button" onClick={() => setActiveTab("notifications")}>
    						<Bell size={18} strokeWidth={1.5} />
    						<span className="text-sm font-medium">{account.tabs.notifications}</span>
						</button>
						<button className={`flex-1 flex items-center justify-center gap-2 py-3 border-b-2 cursor-pointer ${activeTab === "account" ? "border-[#173C32] text-[#173C32]" : "border-transparent text-[#6B756D] hover:text-[#173C32]"}`}
							type="button" onClick={() => setActiveTab("account")}>
    						<Settings2 size={18} strokeWidth={1.5} />
    						<span className="text-sm font-medium">{account.tabs.account}</span>
						</button>
					</div>
					<div className={`w-full max-w-lg sm:max-w-3xl lg:max-w-250 ${activeTab ===  "account" ? "h-fit" : "h-fit sm:min-h-180 lg:min-h-0 overflow-hidden rounded-2xl border border-[#D9DCD5] bg-white shadow-md"}`}>
    					<section className={`flex flex-col ${activeTab ===  "account" ? "p-0" : "sm:justify-center lg:justify-start py-9 sm:py-7 lg:py-12 px-6 sm:px-10 lg:px-12"}`}>
        					<div className="w-full sm:max-w-lg sm:mx-auto lg:max-w-none">
								{activeTab === "profile" && (
									<>
										<div className="mt-5 sm:mt-7 lg:mt-5">
											<h1 className="font-semibold -mt-10">{account.profile.title}</h1>
											<p className="text-[#6B756D] text-[13px] mt-1">{account.profile.description}</p>
										</div>
										<div className="mt-7 flex gap-4 items-center">
											{profilePhoto ? (<Image src={profilePhoto} alt={account.profile.uploadPhoto} width={75} height={75} unoptimized className="mb-5 w-18.75 h-18.75 rounded-[37px] object-cover"/>) : (<UserRound size={10} strokeWidth={1} className="text-[#206956] bg-[#a0b8ae68] mb-5 w-18.75 h-18.75 rounded-[37px] p-2"/>)}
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
    										<button type="button" onClick={handleCancel} className="h-fit px-5 py-3 rounded-lg border border-[#D9DCD5] text-sm font-semibold text-[#6B756D] hover:bg-[#F7F8F3] cursor-pointer">
    											{account.profile.cancelButtom}
    										</button>
    										<button type="submit" onClick={handleSave}
												className={`h-fit px-5 py-3 rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer transition-colors ${hasChanges ? "bg-[#173C32] text-white hover:bg-[#245f51]"
        											: "bg-[#DCE5DF] text-[#52665B] hover:bg-[#CFDCD3]"}`}>
												<Check />
    										    {account.profile.saveButtom}
    										</button>
										</div>
									</>
								)}
								{activeTab === "security" &&(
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
													<button type="button" onClick={() => {setNewEmail("");setIsChangeEmailOpen(true);}} className="h-fit px-5 py-3 rounded-lg border border-[#D9DCD5] text-sm font-semibold text-[#1b4b3e] hover:bg-[#F7F8F3] cursor-pointer justify-start -mt-10">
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
													<button onClick={() => {if (savedSecurity.password) {setNewPassword(""); setIsChangePasswordOpen(true);} else { setPassword(""); setIsAddPasswordOpen(true);}}}
														type="button" className="h-fit px-5 py-3 rounded-lg border border-[#D9DCD5] text-sm font-semibold text-[#1b4b3e] hover:bg-[#F7F8F3] cursor-pointer justify-start">
														{savedSecurity.password ? account.security.changePassword : account.security.addPassword}
													</button>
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
													<button className="h-fit px-5 py-3 rounded-lg border border-[#D9DCD5] text-sm font-semibold text-[#1b4b3e] hover:bg-[#F7F8F3] cursor-pointer justify-start ">
														{savedSecurity.twoFactor ? account.security.disable2FA : account.security.enable2FA}
													</button>
												</div>
											</div>
										</div>
										<div className="flex w-full border-b border-[#E5E7E5] mt-5"></div>
										<div className="mt-5">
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
													<button disabled={savedSecurity.google && !savedSecurity.password}  onClick={() => savedSecurity.google ? setIsDisconnectGoogleOpen(true) : setIsConnectGoogleOpen(true)}
														className="h-fit px-5 py-3 rounded-lg border border-[#D9DCD5] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#F7F8F3] cursor-pointer text-sm font-semibold text-[#1b4b3e]">
														{savedSecurity.google ? account.security.disconnectGoogle : account.security.connectGoogle}
													</button>
												</div>
											</div>
											{savedSecurity.google && !savedSecurity.password ? <p className="text-[#873d2d] text-xs mt-4 p-4 bg-[#f7eee8] rounded-xl">{account.security.googleOnlyWarning}</p> : null}
										</div>
									</>
								)}
								{activeTab === "security" && isChangeEmailOpen && (
									 <div className="fixed inset-0 z-50 flex items-center justify-center bg-green-950/20">
        								<div className="w-full max-w-xl rounded-2xl bg-white sm:p-10 shadow-xl">
											<form onSubmit={handleChangeEmailSubmit}>
												<div>
                									<h1 className="font-bold text-lg mb-5">{account.security.changeEmail}</h1>
													<p className="text-xs font-semilight text-[#6B756D] mb-5">{account.security.emailDescription}</p>
													<label className="font-semibold text-sm ">{account.security.newEmailAddress}</label>
													<input 
														type="email"
														value={newEmail}
                    									onChange={(e) => setNewEmail(e.target.value)}
                    									required
														className="mt-2.5 w-full h-12 sm:h-13.5 lg:h-11 border-[#8d948f] border-[0.8px] rounded-lg text-sm sm:text-base lg:text-sm ps-4 pe-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] cursor-text"
													/>
													<div  className="w-full mt-6 flex justify-end gap-3">
    													<button type="button" onClick={() => setIsChangeEmailOpen(false)} className="h-fit px-5 py-3 rounded-lg border border-[#245f51] text-sm font-semibold text-[#6B756D] hover:bg-[#F7F8F3] cursor-pointer">
    														{account.profile.cancelButtom}
    													</button>
    													<button type="submit" className="bg-[#143b32] text-white hover:bg-[#143b32e3] cursor-pointer text-sm rounded-lg border h-fit px-5 py-3 ">
    											    		{account.security.continueButton}
    													</button>
													</div>
												</div>
											</form>
										</div>
									</div>
								)}
								{activeTab === "security" && (isAddPasswordOpen || isChangePasswordOpen) && (
									 <div className="fixed inset-0 z-50 flex items-center justify-center bg-green-900/20">
        								<div className="w-full max-w-xl rounded-2xl bg-white sm:p-10 shadow-xl">
											<form onSubmit={handleChangePasswordSubmit}>
												<div>
                									<h1 className="font-bold text-lg mb-5">
    													{isChangePasswordOpen ? account.security.changePasswordTitle : account.security.addPasswordTitle}
													</h1>
													<p className="text-xs font-semilight text-[#6B756D] mb-5">{account.security.passwordModalDescription}</p>
													{isChangePasswordOpen && (
														<>
															<label className="font-semibold text-sm">{account.security.currentPassword}</label>
															<div className="relative w-full mb-2">
																<input
																	type={showCurrentPassword ? "text" : "password"}
																	value={currentPassword}
																	className="mt-2.5 w-full h-12 sm:h-13.5 lg:h-11 border-[#8d948f] border-[0.8px] rounded-lg text-sm sm:text-base lg:text-sm ps-4 pe-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] cursor-text"
																	onChange={(e) => {setCurrentPassword(e.target.value); setCurrentPasswordError("");}}
																	required
																/>
																<button
																	type="button"
																	className="absolute inset-e-2.5 top-1/2 mt-1.25 -translate-y-1/2 text-[#6B756D] cursor-pointer hover:bg-[#F7F8F3] p-2 rounded-md transition-colors focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
																	onClick={() => setShowCurrentPassword(!showCurrentPassword)}>
																	{showCurrentPassword ? (<EyeOff size={18} strokeWidth={2} />) : (<Eye size={18} strokeWidth={2} />)}
																</button>
															</div>
															{currentPasswordError && (<p className="text-xs text-[#B36B6B] mt-2">{currentPasswordError}</p>)}
														</>
													)}
													<label className="font-semibold text-sm">{account.security.newPassword}</label>
													<div className="relative w-full">
														<input
															type={showNewPassword ? "text" : "password"}
															value={newPassword}
															className="mt-2.5 w-full h-12 sm:h-13.5 lg:h-11 border-[#8d948f] border-[0.8px] rounded-lg text-sm sm:text-base lg:text-sm ps-4 pe-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] cursor-text"
															onChange={(e) => {setNewPassword(e.target.value); setNewPasswordError("");}}
															required
														/>
														<button
															type="button"
															className="absolute inset-e-2.5 top-1/2 mt-1.25 -translate-y-1/2 text-[#6B756D] cursor-pointer hover:bg-[#F7F8F3] p-2 rounded-md transition-colors focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
															onClick={() => setShowNewPassword(!showNewPassword)}>
															{showNewPassword ? (<EyeOff size={18} strokeWidth={2} />) : (<Eye size={18} strokeWidth={2} />)}
														</button>
													</div>
													<p className="text-xs font-semilight text-[#6B756D] mt-2 mb-2">{account.security.passwordHint}</p>
													{newPasswordError && (<p className="text-xs text-[#B36B6B] mt-2">{newPasswordError}</p>)}
													<label className="font-semibold text-sm">{account.security.confirmNewPassword}</label>
													<div className="relative w-full">
														<input
															type={showConfirmPassword ? "text" : "password"}
															value={confirmNewPassword}
															className="mt-2.5 w-full h-12 sm:h-13.5 lg:h-11 border-[#8d948f] border-[0.8px] rounded-lg text-sm sm:text-base lg:text-sm ps-4 pe-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] cursor-text"
															onChange={(e) => {setConfirmNewPassword(e.target.value); setConfirmPasswordError("");}}
															required
														/>
														<button
															type="button"
															className="absolute inset-e-2.5 top-1/2 mt-1.25 -translate-y-1/2 text-[#6B756D] cursor-pointer hover:bg-[#F7F8F3] p-2 rounded-md transition-colors focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
															onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
															{showConfirmPassword ? (<EyeOff size={18} strokeWidth={2} />) : (<Eye size={18} strokeWidth={2} />)}
														</button>
													</div>
													{confirmPasswordError && (<p className="text-xs text-[#B36B6B] mt-2">{confirmPasswordError}</p>)}
													<div  className="w-full mt-6 flex justify-end gap-3">
    													<button type="button" className="h-fit px-5 py-3 rounded-lg border border-[#245f51] text-sm font-semibold text-[#6B756D] hover:bg-[#F7F8F3] cursor-pointer"
															onClick={() => {setIsChangePasswordOpen(false); setIsAddPasswordOpen(false); setCurrentPassword(""); setNewPassword(""); setConfirmNewPassword(""); setShowCurrentPassword(false);
    															setShowNewPassword(false); setShowConfirmPassword(false); setCurrentPasswordError(""); setNewPasswordError(""); setConfirmPasswordError("");}}>
    														{account.profile.cancelButtom}
    													</button>
    													<button type="submit" className="bg-[#143b32] text-white hover:bg-[#143b32e3] text-sm cursor-pointer rounded-lg border h-fit px-5 py-3 ">
    											    		{account.profile.saveButtom}
    													</button>
													</div>
												</div>
											</form>
										</div>
									</div>
								)}
								{activeTab === "security" && (isDisconnectGoogleOpen || isConnectGoogleOpen) &&(
									<div className="fixed inset-0 z-50 flex items-center justify-center bg-green-900/20">
        								<div className="w-full max-w-xl rounded-2xl bg-white sm:p-10 shadow-xl">
											<div>
												<h1 className="font-bold text-lg mb-5">{isConnectGoogleOpen ? account.security.connectGoogleTitle : account.security.disconnectGoogleTitle}</h1>
												<p className="text-[#6B756D] text-[12px] ">{isConnectGoogleOpen ? account.security.connectGoogleDescription : account.security.disconnectGoogleDescription}</p>
											</div>
											<div  className="w-full mt-6 flex justify-end gap-3">
    											<button type="button" className="h-fit px-5 py-3 rounded-lg border border-[#245f51] text-sm font-semibold text-[#6B756D] hover:bg-[#F7F8F3] cursor-pointer"
													onClick={() => {setIsConnectGoogleOpen(false); setIsDisconnectGoogleOpen(false)}}>
    												{account.profile.cancelButtom}
    											</button>
    											<button type="submit" className="bg-[#143b32] text-white hover:bg-[#143b32e3] cursor-pointer text-sm rounded-lg border h-fit px-5 py-3 ">
    												{account.security.confirm}
    											</button>
											</div>
										</div>
									</div>
								)}
								{activeTab === "notifications" && (
									<>
										<div className="mt-5">
											<h1 className="font-semibold -mt-10">{account.notifications.notificationsTitle}</h1>
											<p className="text-[#6B756D] text-[13px] mt-1">{account.notifications.notificationsDescription}</p>
										</div>
										<div className="flex justify-between items-center pt-8">
											<div>
												<p className="font-semibold text-sm">{account.notifications.inAppNotifications}</p>
												<p className="text-[#6B756D] text-[13px] mt-1">{account.notifications.inAppNotificationsDescription}</p>
											</div>
											<button type="button" onClick={() => setNotificationSettings(notificationSettings => ({...notificationSettings, inApp: !notificationSettings.inApp}))}
                								className={`relative w-15 h-8 rounded-full transition-colors cursor-pointer ${notificationSettings.inApp ? "bg-[#245f51]" : "bg-[#D9DCD5]"}`}>
                								<span className={`absolute top-1 w-6 h-6 rounded-full bg-white flex items-center justify-center transition-all ${notificationSettings.inApp ? "right-1" : "left-1"}`}>
                    								{notificationSettings.inApp && (<span className="text-[#245f51] text-lg"><Check size={15}/></span>)}
												</span>
            								</button>
										</div>
										<div className="flex w-full border-b border-[#E5E7E5] mt-5"></div>
										<div className="flex justify-between items-center pt-8">
											<div>
												<p className="font-semibold text-sm">{account.notifications.browserNotifications}</p>
												<p className="text-[#6B756D] text-[13px] mt-1">{account.notifications.browserNotificationsDescription}</p>
											</div>
											<button type="button" onClick={() => setNotificationSettings({...notificationSettings, browser: !notificationSettings.browser})}
                								className={`relative w-15 h-8 rounded-full transition-colors cursor-pointer ${notificationSettings.browser ? "bg-[#245f51]" : "bg-[#D9DCD5]"}`}>
                								<span className={`absolute top-1 w-6 h-6 rounded-full bg-white flex items-center justify-center transition-all ${notificationSettings.browser ? "right-1" : "left-1"}`}>
                    								{notificationSettings.browser && (<span className="text-[#245f51] text-lg"><Check size={15}/></span>)}
												</span>
            								</button>
										</div>
										<div className="flex w-full border-b border-[#E5E7E5] mt-5"></div>
										<div className="flex justify-between items-center pt-8">
											<div>
												<p className="font-semibold text-sm">{account.notifications.emailNotifications}</p>
												<p className="text-[#6B756D] text-[13px] mt-1">{account.notifications.emailNotificationsDescription}</p>
											</div>
											<button type="button" onClick={() => setNotificationSettings({...notificationSettings, email: !notificationSettings.email})}
                								className={`relative w-15 h-8 rounded-full transition-colors cursor-pointer ${notificationSettings.email ? "bg-[#245f51]" : "bg-[#D9DCD5]"}`}>
                								<span className={`absolute top-1 w-6 h-6 rounded-full bg-white flex items-center justify-center transition-all ${notificationSettings.email ? "right-1" : "left-1"}`}>
                    								{notificationSettings.email && (<span className="text-[#245f51] text-lg"><Check size={15}/></span>)}
												</span>
            								</button>
										</div>
										<div className="flex w-full border-b border-[#E5E7E5] mt-5"></div>
										<div className="flex justify-between items-center pt-8">
											<div>
												<p className="font-semibold text-sm">{account.notifications.notificationSounds}</p>
												<p className="text-[#6B756D] text-[13px] mt-1">{account.notifications.notificationSoundsDescription}</p>
											</div>
											<button type="button" onClick={() => setNotificationSettings({...notificationSettings, sounds: !notificationSettings.sounds})}
                								className={`relative w-15 h-8 rounded-full transition-colors cursor-pointer ${notificationSettings.sounds ? "bg-[#245f51]" : "bg-[#D9DCD5]"}`}>
                								<span className={`absolute top-1 w-6 h-6 rounded-full bg-white flex items-center justify-center transition-all ${notificationSettings.sounds ? "right-1" : "left-1"}`}>
                    								{notificationSettings.sounds && (<span className="text-[#245f51] text-lg"><Check size={15}/></span>)}
												</span>
            								</button>
										</div>
										<div className="mt-4 p-4 rounded-xl bg-[#f0f4ee]">
											<div className="flex gap-3">
												<CircleExclamationPoint size={20} className="text-[#245f51] rotate-180"/>
												<p className="font-bold text-sm">{account.notifications.buildingPreferencesTitle}</p>
											</div>
											<p className="text-sm text-[#5b6961] mt-1 ml-8">{account.notifications.buildingPreferencesDescription}</p>
										</div>
									</>
								)}
								{activeTab === "account" && (
									<>
										<div className="border border-[#D9DCD5] rounded-2xl p-6 sm:p-10 bg-white">
            								<div>
            								    <h1 className="font-semibold text-lg">{account.account.generalPreferencesTitle}</h1>
            								    <p className="text-[#6B756D] text-sm mt-2">{account.account.generalPreferencesDescription}</p>
            								</div>
            								<div className="mt-10 max-w-md">
                								<label className="font-semibold text-sm block mb-3">{account.account.preferredLanguage}</label>
                								<select value={lang} onChange={(e) => setLang(e.target.value as "en" | "fr" | "ar")}
													className="w-full h-14 rounded-xl border border-[#9CA39E] bg-white px-4 text-sm outline-none focus:border-[#245f51] cursor-pointer">
                								    <option value="en">English</option>
                								    <option value="fr">Français</option>
                								    <option value="ar">العربية</option>
                								</select>
                								<p className="text-[#6B756D] text-sm mt-4">{account.account.languageAppliedHint}</p>
            								</div>
        								</div>
										<div className="border border-[#D8C8C1] rounded-2xl p-6 sm:p-10 mt-8 bg-white">
        								    <div className="flex items-center gap-3">
        								        <Trash2 size={24} className="text-[#854D3D]" />
        								        <h1 className="font-bold text-xl text-[#854D3D]">{account.account.deleteAccount}</h1>
        								    </div>
        								    <p className="text-[#6B756D] text-sm sm:text-base leading-7 mt-5 max-w-3xl">
        								        {account.account.deleteAccountDescription}
        								    </p>
											{blockedMemberships.some(membership => membership.otherManagers === 0) ?
												<div className="mt-4 p-4 rounded-xl bg-[#faf2ed]">
													<div className="flex gap-3">
														<ShieldExclamationPoint size={20} className="text-[#873d2d]"/>
														<p className="font-bold text-sm text-[#873d2d]">{account.account.deletionBlockedTitle}</p>
													</div>
													<p className="text-sm text-[#5b6961] mt-1 ml-8">{account.account.deletionBlockedDescription}</p>
													<ul className="space-y-2 divide-y divide-[#873d2d] mt-7">
        												{blockedMemberships.map((membership) => (
            												<li key={membership.id} className="text-sm flex justify-between items-center font-bold pb-3">
            												    <div>
																	<p>{membership.name}</p>
            														<p className="text-xs font-medium text-[#6B756D] mt-1 capitalize">{membership.id} . {membership.role}</p>
																</div>
																<span className="text-[#854D3D] bg-white p-1 rounded-xl">{account.account.onlyManager}</span>
            												</li>
        												))}
    												</ul>
												</div> :
        								    	<div className="flex items-center gap-3 mt-8">
        								    	    <CircleCheck size={24} className="text-[#456F61]" />
        								    	    <p className="text-[#456F61] text-sm sm:text-base">{account.account.residentDeletionNotice}</p>
        								    	</div>}
        								    <button type="button" onClick={() => setIsDeleteAccountOpen(true)} disabled={blockedMemberships.some(membership => membership.otherManagers === 0)}
												className="mt-8 px-7 py-4 rounded-xl bg-[#854D3D] hover:bg-[#713F32] text-white font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
        								        {account.account.deleteAccount}
        								    </button>
        								</div>
									</>
								)}
								{isDeleteAccountOpen && (
									<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
										<div className="bg-white rounded-2xl p-6 sm:p-8 w-full max-w-lg">
											<h2 className="text-xl font-bold">{account.account.deleteConfirmationTitle}</h2>
											<p className="mt-4 text-sm text-[#6B756D]">{account.account.deleteConfirmationDescription}</p>
											<label className="font-semibold text-sm block mt-6">{account.account.confirmWithPassword}</label>
											<div className="relative w-full">
												<input type={showDeletePassword ? "text" : "password"} value={deletePassword}
													onChange={(e) => {setDeletePassword(e.target.value); setDeletePasswordError("");}}
													className="mt-2.5 w-full h-12 sm:h-13.5 lg:h-11 border-[#8d948f] border-[0.8px] rounded-lg text-sm sm:text-base lg:text-sm ps-4 pe-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] cursor-text"
													required
												/>
												<button type="button" className="absolute inset-e-2.5 top-1/2 mt-1.25 -translate-y-1/2 text-[#6B756D] cursor-pointer hover:bg-[#F7F8F3] p-2 rounded-md transition-colors focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
													onClick={() => setShowDeletePassword(!showDeletePassword)}>
													{showDeletePassword ? <EyeOff size={18}/> : <Eye size={18}/> }
												</button>
											</div>
											{deletePasswordError && (<p className="text-xs text-[#B36B6B] mt-2">{deletePasswordError}</p>)}
											<div className="mt-4 p-4 rounded-xl bg-[#f0f4ee]">
												<p className="text-[13px] text-[#5b6961] mt-1">{account.account.deletionPreviewNotice}</p>
											</div>
											<div className="flex justify-end gap-3 mt-8">
												<button
													type="button"
													onClick={() => { setIsDeleteAccountOpen(false); setDeletePassword(""); setDeletePasswordError(""); setShowDeletePassword(false);}}
													className="px-5 py-3 rounded-lg border border-[#D9DCD5] text-sm font-semibold">
													{account.profile.cancelButtom}
												</button>
												<button type="button" onClick={handleDeleteAccount} className="px-5 py-3 rounded-lg bg-[#854D3D] text-white text-sm font-semibold" >
													{account.account.deleteAccount}
												</button>
											</div>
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
