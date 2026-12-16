"use client";

import { ExploreHeader } from "@/components/explore/explore-header";
import { useLanguage } from "@/lib/langs/language-provider";
import { UserRound, LockKeyhole, Bell, Settings2, Check } from "lucide-react";
import { useEffect, useState } from "react";
import Image from "next/image";
import type { E164Number } from "libphonenumber-js/core";
import "react-phone-number-input/style.css";
import PhoneInput from "react-phone-number-input";
import { initialProfile, createdAt } from "./mock-data";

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
	const hasChanges =
    	firstName !== savedProfile.firstName ||
    	lastName !== savedProfile.lastName ||
    	username !== savedProfile.username ||
    	phoneNumber !== savedProfile.phone.replace(/\s/g, "") ||
   		profilePhoto !== (savedProfile.photo || null);
	const handleSave = () => {
    	const updatedProfile = {
    	    firstName,
    	    lastName,
    	    username,
    	    phone: phoneNumber || "",
    	    photo: profilePhoto || "",
    	};
    	setSavedProfile(updatedProfile);
    	console.log("Profile updated:", updatedProfile);
	};
	const handleCancel = () => {
	    setFirstName(savedProfile.firstName);
	    setLastName(savedProfile.lastName);
	    setUsername(savedProfile.username);
	    setPhoneNumber(savedProfile.phone.replace(/\s/g, "") as E164Number);
	    setProfilePhoto(savedProfile.photo || null);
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
						<button className="flex-1 flex items-center justify-center gap-2 py-3 border-b-2 border-transparent text-[#6B756D] hover:bg-white cursor-pointer">
    						<UserRound size={18} strokeWidth={1.5} />
    						<span className="text-sm font-medium">{account.tabs.profile}</span>
						</button>
						<button className="flex-1 flex items-center justify-center gap-2 py-3 border-b-2 border-transparent text-[#6B756D] hover:bg-white cursor-pointer">
    						<LockKeyhole size={18} strokeWidth={1.5} />
    						<span className="text-sm font-medium">{account.tabs.security}</span>
						</button>
						<button className="flex-1 flex items-center justify-center gap-2 py-3 border-b-2 border-transparent text-[#6B756D] hover:bg-white cursor-pointer">
    						<Bell size={18} strokeWidth={1.5} />
    						<span className="text-sm font-medium">{account.tabs.notifications}</span>
						</button>
						<button className="flex-1 flex items-center justify-center gap-2 py-3 border-b-2 border-transparent text-[#6B756D] hover:bg-white cursor-pointer">
    						<Settings2 size={18} strokeWidth={1.5} />
    						<span className="text-sm font-medium">{account.tabs.account}</span>
						</button>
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
							</div>
						</section>
					</div>
					<p className="text-[#6B756D] text-[12px] mt-1">{account.accountDetailsNote}</p>
				</div>
			</main>
		</div>
	);
}

