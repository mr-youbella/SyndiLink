"use client";

import Header from "@/components/header/header";
import { useLanguage } from "@/lib/langs/language-provider";
import { House, UserRound } from "lucide-react";
import Image from "next/image";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { useState, useEffect } from "react";
import type { E164Number } from "libphonenumber-js/core";


export default function Profile()
{
	const { lang, t } = useLanguage();
	const loginText = t.auth;
	const profile = t.completeProfile;
	const [username, setUsername] = useState("");
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [errors, setErrors] = useState({
    	username: "",
    	firstName: "",
    	lastName: "",
	});
	const [phoneNumber, setPhoneNumber] = useState<E164Number | undefined>();
	function handleSubmit(e: React.SubmitEvent<HTMLFormElement>)
	{
    	e.preventDefault();
    	const newErrors = {
        	username: username.trim() ? "" : profile.usernameRequired,
        	firstName: firstName.trim() ? "" : profile.firstNameRequired,
        	lastName: lastName.trim() ? "" : profile.lastNameRequired,
    	};
    	setErrors(newErrors);
    	if (Object.values(newErrors).some((error) => error !== "")) {
        	return;
    	}
	}
	const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
	const [photoError, setPhotoError] = useState("");
	const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    	const file = e.target.files?.[0];
   		if (file)
		{
			if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
     			setPhotoError("Choose a JPEG, PNG, or WebP image up to 5 MB.");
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
							<div>
								<h1 className="text-[#173C32] font-bold text-3xl sm:text-4xl lg:text-3xl tracking-tight">{profile.title}</h1>
								<p className="font-light text-sm sm:text-base lg:text-sm text-[#6B756D] mt-1.5">{profile.description}</p>
							</div>
							<div dir="ltr" className="mt-7 flex flex-3 gap-4 items-center">
								{profilePhoto ? (<Image src={profilePhoto} alt="Profile photo" width={75} height={75} unoptimized className="mb-5 w-18.75 h-18.75 rounded-[37px] object-cover"/>) : (<UserRound size={10} strokeWidth={1} className="text-[#206956] bg-[#a0b8ae68] mb-5 w-18.75 h-18.75 rounded-[37px] p-2"/>)}
								<h2 className="font-extrabold -mt-12.5">{profile.profilePicture}</h2>
								<p className="font-light text-sm sm:text-base lg:text-sm text-[#6B756D] -ms-32.5">{profile.optional}</p>
								<input type="file" accept="image/*" id="profilePhoto" className="hidden" onChange={handlePhotoChange}/>
								<label htmlFor="profilePhoto" className="cursor-pointer rounded-lg border border-[#245f51] px-4 py-2 text-sm font-semibold text-[#245f51] hover:bg-[#F7F8F3] ml-auto">{profile.uploadPhoto}</label>
							</div>
							{photoError && (<p className="text-red-600 text-xs mt-1">{photoError}</p>)}
							<div className="w-full">
								<p className="font-light text-sm sm:text-base lg:text-sm text-[#6B756D]">{profile.requiredFields}</p>
							</div>
							<form onSubmit={handleSubmit}>
								<div className="w-full mt-2">
									<p className="text-[#173C32] text-sm sm:text-base lg:text-sm font-bold">{profile.username}<span className="text-red-700 bold"> *</span></p>
									<input
										type="text" placeholder={profile.usernamePlaceholder}
										value={username} onChange={(e) => setUsername(e.target.value)}
										className="mt-2.5 w-full h-12 sm:h-13.5 lg:h-11 border-[#8d948f] border-[0.8px] rounded-lg text-sm sm:text-base lg:text-sm ps-4 pe-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] cursor-text"
									/>
									{errors.username && (<p className="text-red-600 text-xs mt-1">{errors.username}</p>)}
								</div>
								<div className="w-full mt-2 flex gap-4">
									<div className="w-1/2">
										<p className="text-[#173C32] text-sm sm:text-base lg:text-sm font-bold">{profile.firstName}<span className="text-red-700 bold"> *</span></p>
										<input
											type="text" placeholder={profile.firstNamePlaceholder}
											value={firstName} onChange={(e) => setFirstName(e.target.value)}
											className="mt-2.5 w-full h-12 sm:h-13.5 lg:h-11 border-[#8d948f] border-[0.8px] rounded-lg text-sm sm:text-base lg:text-sm ps-4 pe-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] cursor-text"
										/>
										{errors.firstName && (<p className="text-red-600 text-xs mt-1">{errors.firstName}</p>)}
									</div>
									<div className="w-1/2">
										<p className="text-[#173C32] text-sm sm:text-base lg:text-sm font-bold">{profile.lastName}<span className="text-red-700 bold"> *</span></p>
										<input
											type="text" placeholder={profile.lastNamePlaceholder}
											value={lastName} onChange={(e) => setLastName(e.target.value)}
											className="mt-2.5 w-full h-12 sm:h-13.5 lg:h-11 border-[#8d948f] border-[0.8px] rounded-lg text-sm sm:text-base lg:text-sm ps-4 pe-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] cursor-text"
										/>
										{errors.lastName && (<p className="text-red-600 text-xs mt-1">{errors.lastName}</p>)}
									</div>
								</div>
								<div className="w-full mt-2">
									<p className="text-[#173C32] text-sm sm:text-base lg:text-sm font-bold">{profile.phoneNumber}<span className="font-light text-sm sm:text-base lg:text-sm text-[#6B756D]"> {profile.optional}</span></p>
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
								<div className="w-full mt-7">
									<button 
										type="submit"
										className="w-full h-12 sm:h-13.5 lg:h-11 text-sm sm:text-base lg:text-sm font-semibold border border-[#D9DCD5] rounded-[10px] flex items-center justify-center gap-2 bg-[#173C32] hover:bg-green-900 text-white cursor-pointer focus-visible:outline-offset-3 focus-visible:outline-[#245f51]">
										{profile.completeProfileButton}
									</button>
								</div>
							</form>
						</div>
					</section>
				</div>
			</main>
		</div>
	);
}
