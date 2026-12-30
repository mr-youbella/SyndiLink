import { useId, useState, type ReactNode } from "react";
import { messages } from "@/lib/langs/messages";
import { ConfirmAction } from "./BuildingActions";
import NotificationSettings from "./NotificationSettings";
import {
	Heading, formatMemberSince, muted, page, surface, type BuildingDetails, type Locale,
} from "./shared";
import Image from "next/image";
import { leaveBuilding } from "@/lib/api/buildings";

type Props = {
	details: BuildingDetails;
	locale: Locale;
	buildingCode?: string;
	membership?: {
		status?: "active" | "inactive";
		apartments?: readonly string[];
		memberSince?: string;
	};
	buildingId: string;
	onStatus: (message: string) => void;
	onDeleted: () => void;
};

function Detail({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
	return (
		<div className={`min-w-0 ${wide ? "sm:col-span-2" : ""}`}>
			<dt className={muted}>{label}</dt>
			<dd className="mt-1 wrap-break-word font-semibold text-[#1f2925]">{children}</dd>
		</div>
	);
}

export default function ResidentSettings({ details, locale, buildingCode, membership, buildingId, onStatus,
	onDeleted, }: Props) {
	const id = useId();
	const [failedCover, setFailedCover] = useState("");
	const text = messages[locale].resident_settings;
	const address = [
		[details.buildingNumber, details.streetAddress].filter(Boolean).join(" "),
		details.neighborhood,
		[details.postalCode, details.city].filter(Boolean).join(" "),
	].filter(Boolean).join(", ");

	return (
		<section lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} aria-labelledby={`${id}-title`} className={page}>
			<div className="mx-auto max-w-5xl space-y-5">
				<header>
					<h1 id={`${id}-title`} className="text-2xl font-extrabold sm:text-3xl">{text.title}</h1>
					<p className={`mt-2 ${muted}`}>{text.intro}</p>
				</header>

				<section aria-labelledby={`${id}-building`} className={surface}>
					<Heading id={`${id}-building`} title={text.buildingInfoTitle} description={text.buildingInfoIntro} />
					<div className="mt-5 grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
						{details.cover && failedCover !== details.cover ? (
							<Image
								src={details.cover}
								alt=""
								width={400}
								height={400}
								unoptimized
								onError={() => setFailedCover(details.cover)}
								className="aspect-square w-full rounded-xl object-cover"
							/>
						) : (
							<div className={`flex aspect-square min-h-40 items-center justify-center rounded-xl bg-[#f7f8f4] p-4 text-center ${muted}`}>
								{details.cover ? text.coverUnavailable : text.noCover}
							</div>
						)}
						<div className="min-w-0">
							<dl className="grid gap-4 sm:grid-cols-2">
								<Detail label={text.buildingName}><bdi>{details.name || text.notProvided}</bdi></Detail>
								<Detail label={text.buildingCode}><bdi className={buildingCode ? "font-mono" : undefined}>{buildingCode || text.notProvided}</bdi></Detail>
								<Detail label={text.address} wide><bdi>{address || text.addressUnavailable}</bdi></Detail>
							</dl>
							{details.description && (
								<p dir="auto" className={`mt-4 wrap-anywhere ${muted}`}>{details.description}</p>
							)}
						</div>
					</div>
				</section>

				<section aria-labelledby={`${id}-membership`} className={surface}>
					<Heading id={`${id}-membership`} title={text.membershipTitle} description={text.membershipIntro} />
					<dl className="mt-5 grid gap-4 sm:grid-cols-2">
						{/* <Detail label={text.membershipStatus}>
							{membership?.status
								? <span className="inline-block rounded-md bg-[#e7eee7] px-2.5 py-1 text-sm">{membership.status === "active" ? text.active : text.inactive}</span>
								: text.notProvided}
						</Detail> */}
						<Detail label={text.role}>{text.resident}</Detail>
						<Detail label={text.assignedApartments}>
							{membership?.apartments?.length ? (
								<ul className="flex flex-wrap gap-2">
									{membership.apartments.map((apartment) => (
										<li key={apartment} className="rounded-md bg-[#f7f8f4] px-2.5 py-1 text-sm">
											{text.apartment} <bdi>{apartment}</bdi>
										</li>
									))}
								</ul>
							) : text.notProvided}
						</Detail>
						<Detail label={text.memberSince}>
							{formatMemberSince(membership?.memberSince, locale, text.notProvided)}
						</Detail>
					</dl>
				</section>

				<NotificationSettings
					title={text.notificationTitle}
					intro={text.notificationIntro}
					labels={text}
					descriptions={{
						announcements: text.announcementsDescription,
						groupChat: text.groupChatDescription,
						privateMessages: text.privateMessagesDescription,
						events: text.eventsDescription,
						payments: text.paymentsDescription,
						campaigns: text.campaignsDescription,
						maintenance: text.maintenanceDescription,
						buildingUpdates: text.buildingUpdatesDescription,
						membershipUpdates: text.membershipUpdatesDescription,
					}}
					onLabel={text.on}
					offLabel={text.off}
				/>

				<section aria-labelledby={`${id}-danger`} className={surface}>
					<Heading id={`${id}-danger`} title={text.dangerTitle} description={text.dangerIntro} />
					<div className="mt-4">
						<ConfirmAction
							label={text.leaveResidence}
							title={text.leaveTitle}
							description={text.leaveDescription}
							cancel={text.cancel}
							confirm={text.confirmDeparture}
							onConfirm={async () => {
								try {
									await leaveBuilding(buildingId);

									onStatus("You have left the building successfully.");
									onDeleted();
								} catch (error) {
									const message =
										error instanceof Error
											? error.message
											: "Failed to leave building.";

									onStatus(message);
									throw error;
								}
							}}
						/>
					</div>
				</section>
			</div>
		</section>
	);
}
