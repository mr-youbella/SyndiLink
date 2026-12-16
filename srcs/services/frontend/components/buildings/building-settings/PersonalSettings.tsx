import { useId } from "react";
import NotificationSettings from "./NotificationSettings";
import { Heading, formatMemberSince, muted, surface, type Locale, type SettingsText } from "./shared";

type Props = {
	text: SettingsText;
	locale: Locale;
	role: "owner" | "syndic";
	memberSince?: string;
};

export default function PersonalSettings({ text, locale, role, memberSince }: Props) {
	const id = useId();
	const fallback = "Not provided";
	const membership = [
		["Membership status", fallback],
		["Role", role === "owner" ? "Owner" : "Syndic"],
		["Assigned apartments", fallback],
		["Member since", formatMemberSince(memberSince, locale, fallback)],
	];

	return (
		<div className="space-y-5">
			<section aria-labelledby={id} className={surface}>
				<Heading id={id} title="My membership" description="Your role and apartment assignments in this building." />
				<dl className="mt-5 grid gap-4 sm:grid-cols-2">
					{membership.map(([label, value]) => (
						<div key={label} className="min-w-0">
							<dt className={muted}>{label}</dt>
							<dd className="mt-1 wrap-anywhere font-medium">{value}</dd>
						</div>
					))}
				</dl>
			</section>
			<NotificationSettings
				title={text.notificationTitle}
				intro={text.notificationIntro}
				labels={text}
				onLabel="On"
				offLabel="Off"
				note="Changes stay in this preview and are not saved to your account."
			/>
		</div>
	);
}
