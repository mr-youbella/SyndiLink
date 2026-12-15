import { useId, useState } from "react";
import { Heading, muted, surface } from "./shared";

export const notificationKeys = [
	"announcements", "groupChat", "privateMessages", "events", "payments",
	"campaigns", "maintenance", "buildingUpdates", "membershipUpdates",
] as const;

type Key = (typeof notificationKeys)[number];

type Props = {
	title: string;
	intro: string;
	labels: Record<Key, string>;
	descriptions?: Record<Key, string>;
	onLabel: string;
	offLabel: string;
	note: string;
};

export default function NotificationSettings({
	title, intro, labels, descriptions, onLabel, offLabel, note,
}: Props) {
	const id = useId();
	const [preferences, setPreferences] = useState<Partial<Record<Key, boolean>>>({});

	return (
		<section aria-labelledby={`${id}-title`} className={surface}>
			<Heading id={`${id}-title`} title={title} description={intro} />
			<div className="mt-4 divide-y divide-[#dce5dd]">
				{notificationKeys.map((key) => {
					const checked = preferences[key] ?? true;
					const description = descriptions?.[key];
					return (
						<label key={key} className="flex min-h-11 cursor-pointer items-center justify-between gap-4 py-4">
							<span className="min-w-0">
								<span id={`${id}-${key}-label`} className="block text-sm font-bold">
									{labels[key]}
								</span>
								{description && (
									<span id={`${id}-${key}-description`} className={`mt-1 block ${muted}`}>
										{description}
									</span>
								)}
							</span>
							<span className="flex shrink-0 flex-col items-center gap-1.5">
								<input
									type="checkbox"
									role="switch"
									aria-labelledby={`${id}-${key}-label`}
									aria-describedby={description ? `${id}-${key}-description` : undefined}
									checked={checked}
									onChange={(event) => {
										const next = event.currentTarget.checked;
										setPreferences((previous) => ({ ...previous, [key]: next }));
									}}
									className="peer sr-only"
								/>
								<span
									aria-hidden="true"
									className="flex h-6 w-11 items-center rounded-full bg-[#65796e] p-0.5 peer-checked:justify-end peer-checked:bg-[#32594c] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#245f51]"
								>
									<span className="size-5 rounded-full bg-white" />
								</span>
								<span aria-hidden="true" className={muted}>{checked ? onLabel : offLabel}</span>
							</span>
						</label>
					);
				})}
			</div>
			<p className={`mt-4 ${muted}`}>{note}</p>
		</section>
	);
}
