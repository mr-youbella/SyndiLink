"use client";

import { useId, useRef, useState } from "react";
import { ChoicePoll } from "@/components/ui/choice-poll";
import {
	DANGER,
	FOCUS,
	MEMBERS,
	MUTED,
	PANEL,
	PEOPLE,
	PRIMARY,
	SECONDARY,
	TITLE,
	canManage,
	isActive,
	results,
	type ManageAction,
	type Poll,
	type Role,
} from "./poll-shared";

export type PollLocale = "en" | "fr" | "ar";

export type PollCardCopy = {
	active: string;
	closed: string;
	managePoll: string;
	closePoll: string;
	deletePoll: string;
	votingOptions: string;
	yourVote: string;
	voteCountOne: string;
	voteCountOther: string;
	membersVoted: string;
	participation: string;
	chooseForManager: string;
	chooseForMember: string;
	submitVote: string;
	voteIncluded: string;
	votingEnded: string;
	cancelVote: string;
	created: string;
	closes: string;
	closedOn: string;
	roles: Partial<Record<Role, string>>;
};

type PollCardProps = {
	poll: Poll;
	role: Role;
	now: number;
	locale: PollLocale;
	copy: PollCardCopy;
	onVote: (pollId: string, option: number | null) => boolean;
	onManage: (pollId: string, action: ManageAction) => void;
};

const formats = {
	en: createFormats("en"),
	fr: createFormats("fr"),
	ar: createFormats("ar"),
};

function createFormats(locale: PollLocale) {
	return {
		number: new Intl.NumberFormat(locale),
		percent: new Intl.NumberFormat(locale, {
			style: "percent",
			maximumFractionDigits: 0,
		}),
		date: new Intl.DateTimeFormat(locale, {
			dateStyle: "medium",
			timeStyle: "short",
		}),
	};
}

function interpolate(template: string, values: Record<string, string>) {
	return template.replace(/\{(\w+)\}/g, (placeholder, key: string) =>
		Object.prototype.hasOwnProperty.call(values, key)
			? values[key]
			: placeholder,
	);
}

export default function PollCard({
	poll,
	role,
	now,
	locale,
	copy,
	onVote,
	onManage,
}: PollCardProps) {
	const headingId = useId();
	const menuRef = useRef<HTMLDetailsElement>(null);
	const optionsRef = useRef<HTMLDivElement>(null);

	const myVote = poll.votes[role];
	const [selected, setSelected] = useState<number | undefined>(myVote);

	const active = isActive(poll, now);
	const canManagePoll = canManage(role);
	const editable = active && myVote === undefined;
	const showResults = canManagePoll || !active || myVote !== undefined;
	const creator = PEOPLE[poll.creator];
	const creatorRole = copy.roles[poll.creator] ?? poll.creator;
	const { counts, total, participation } = results(poll);
	const closing = poll.closedAt ?? poll.closesAt;
	const displayedVote = editable ? selected : myVote;
	const format = formats[locale];

	function manage(action: ManageAction) {
		if (menuRef.current) {
			menuRef.current.open = false;
			menuRef.current.querySelector("summary")?.focus();
		}
		onManage(poll.id, action);
	}

	function focusOption(index = 0) {
		requestAnimationFrame(() => {
			const options =
				optionsRef.current?.querySelectorAll<HTMLButtonElement>(
					'[data-slot="choice-poll-option"]:not(:disabled)',
				);
			options?.[index]?.focus();
		});
	}

	return (
		<article
			lang={locale}
			dir={locale === "ar" ? "rtl" : "ltr"}
			aria-labelledby={headingId}
			className={`${PANEL} flex flex-col`}
		>
			<div className="mb-5 flex flex-wrap items-center justify-between gap-3">
				<div className="flex min-w-0 items-center gap-3">
					<span
						aria-hidden="true"
						className={`grid size-10 shrink-0 place-items-center rounded-full text-xs ${TITLE} ${
							poll.creator === "owner" ? "bg-[#e8efe7]" : "bg-[#f4e6df]"
						}`}
					>
						{creator.initials}
					</span>

					<div className="min-w-0">
						<p className="text-sm font-bold" dir="auto">
							{creator.name}
						</p>
						<p className={`text-sm capitalize ${MUTED}`}>{creatorRole}</p>
					</div>
				</div>

				<div className="flex shrink-0 items-center gap-1">
					<span
						className={`rounded-lg px-2 py-1.5 text-xs font-bold ${
							active
								? "bg-[#e8efe7] text-[#183d35]"
								: "bg-[#f1f3f1] text-[#526159]"
						}`}
					>
						{active ? copy.active : copy.closed}
					</span>

					{canManagePoll && active && (
						<details
							ref={menuRef}
							className="relative"
							onKeyDown={(event) => {
								if (event.key === "Escape") {
									event.currentTarget.open = false;
									event.currentTarget.querySelector("summary")?.focus();
								}
							}}
						>
							<summary
								aria-label={interpolate(copy.managePoll, {
									question: poll.question,
								})}
								className={`grid size-11 cursor-pointer list-none place-items-center rounded-xl text-xl hover:bg-[#f7f8f4] [&::-webkit-details-marker]:hidden ${FOCUS}`}
							>
								<span aria-hidden="true">⋯</span>
							</summary>

							<div className="absolute end-0 top-12 z-30 grid w-44 gap-1 rounded-xl border border-[#dce5dd] bg-white p-1.5 shadow-lg">
								<button
									type="button"
									className={`${SECONDARY} text-start`}
									onClick={() => manage("close")}
								>
									{copy.closePoll}
								</button>
								<button
									type="button"
									className={`${DANGER} text-start`}
									onClick={() => manage("delete")}
								>
									{copy.deletePoll}
								</button>
							</div>
						</details>
					)}
				</div>
			</div>

			<h3
				id={headingId}
				dir="auto"
				className={`break-words text-lg leading-7 ${TITLE}`}
			>
				{poll.question}
			</h3>

			{poll.description && (
				<p dir="auto" className={`mt-1 break-words text-sm leading-6 ${MUTED}`}>
					{poll.description}
				</p>
			)}

			<ChoicePoll.Root
				className="mb-4 mt-5 min-w-0 flex-1"
				value={displayedVote === undefined ? [] : [`option-${displayedVote}`]}
				onValueChange={(value) => {
					const option = Array.isArray(value) ? value[0] : value;
					const index = poll.options.findIndex(
						(_, index) => option === `option-${index}`,
					);
					setSelected(index === -1 ? undefined : index);
				}}
				disabled={!editable}
				hasVoted={myVote !== undefined}
				showResults={showResults}
				votes={
					showResults
						? Object.fromEntries(
								counts.map((count, index) => [`option-${index}`, count]),
							)
						: {}
				}
			>
				<div ref={optionsRef}>
					<ChoicePoll.Options
						aria-label={interpolate(copy.votingOptions, {
							question: poll.question,
						})}
						aria-disabled={!editable}
					>
						{poll.options.map((label, index) => {
							const count = counts[index] ?? 0;

							return (
								<ChoicePoll.Option
									key={index}
									value={`option-${index}`}
									className={`min-h-14 min-w-0 overflow-hidden border-[#dce5dd] bg-white p-3 text-start text-sm shadow-none hover:border-[#245f51] hover:bg-[#f7faf7] disabled:cursor-default disabled:opacity-100 disabled:hover:border-[#dce5dd] disabled:hover:bg-white data-[selected=true]:border-[#245f51] data-[selected=true]:bg-[#f3f8f4] motion-reduce:transition-none [&>span[aria-hidden=true]]:bg-[#e8efe7] [&>span[aria-hidden=true]]:motion-reduce:transition-none ${FOCUS}`}
								>
									<ChoicePoll.Indicator className="border-[#7b8c81] bg-white text-[#245f51] motion-reduce:transition-none group-data-[selected=true]:border-[#245f51] group-data-[selected=true]:bg-[#245f51] group-data-[selected=true]:text-white" />

									<ChoicePoll.Label className="min-w-0 break-words">
										<bdi>{label}</bdi>
										{myVote === index && (
											<span className="block font-bold text-[#245f51]">
												<span aria-hidden="true">✓ </span>
												{copy.yourVote}
											</span>
										)}
									</ChoicePoll.Label>

									{showResults && (
										<span className="shrink-0 text-end tabular-nums">
											<span className="block font-bold text-[#183d35]">
												{format.percent.format(total > 0 ? count / total : 0)}
											</span>
											<span className={MUTED}>
												{interpolate(
													count === 1 ? copy.voteCountOne : copy.voteCountOther,
													{ count: format.number.format(count) },
												)}
											</span>
										</span>
									)}
								</ChoicePoll.Option>
							);
						})}
					</ChoicePoll.Options>
				</div>

				{showResults && (
					<ChoicePoll.Footer className={`mt-auto flex-wrap gap-2 ${MUTED}`}>
						<span>
							{interpolate(copy.membersVoted, {
								total: format.number.format(total),
								members: format.number.format(MEMBERS),
							})}
						</span>
						<span>
							{interpolate(copy.participation, {
								percent: format.percent.format(participation / 100),
							})}
						</span>
					</ChoicePoll.Footer>
				)}
			</ChoicePoll.Root>

			<div className={`border-t border-[#dce5dd] pt-4 ${showResults ? "" : "mt-auto"}`}>
				{editable ? (
					<>
						<p className={`mb-3 text-sm leading-6 ${MUTED}`}>
							{canManagePoll ? copy.chooseForManager : copy.chooseForMember}
						</p>
						<div className="flex flex-wrap gap-2">
							<button
								type="button"
								className={`${PRIMARY} flex-1`}
								disabled={selected === undefined || selected === myVote}
								onClick={() => {
									if (selected !== undefined) onVote(poll.id, selected);
								}}
							>
								{copy.submitVote}
							</button>
						</div>
					</>
				) : (
					<div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
						<p className={`text-sm leading-6 ${MUTED}`}>
							{active ? copy.voteIncluded : copy.votingEnded}
						</p>
					</div>
				)}

				{active && myVote !== undefined && (
					<button
						type="button"
						className={`${SECONDARY} mt-3`}
						onClick={() => {
							if (onVote(poll.id, null)) {
								setSelected(undefined);
								focusOption();
							}
						}}
					>
						{copy.cancelVote}
					</button>
				)}

				<dl className={`mt-4 grid grid-cols-2 gap-4 text-sm leading-6 ${MUTED}`}>
					<div>
						<dt>{copy.created}</dt>
						<dd className="font-semibold text-[#1f2925]">
							<time dateTime={new Date(poll.createdAt).toISOString()}>
								{format.date.format(poll.createdAt)}
							</time>
						</dd>
					</div>
					<div>
						<dt>{active ? copy.closes : copy.closedOn}</dt>
						<dd className="font-semibold text-[#1f2925]">
							<time dateTime={new Date(closing).toISOString()}>
								{format.date.format(closing)}
							</time>
						</dd>
					</div>
				</dl>
			</div>
		</article>
	);
}
