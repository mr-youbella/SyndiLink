"use client";

import { useId, useRef, useState, useEffect } from "react";
import { ChoicePoll } from "@/components/ui/choice-poll";
import {
	DANGER,
	FOCUS,
	MUTED,
	PANEL,
	PRIMARY,
	SECONDARY,
	TITLE,
	canManage,
	isActive,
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
	onVote: (
		pollId: string,
		optionId: string | null,
	) => Promise<boolean>;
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

	const myVote = poll.myVote;
	const [selected, setSelected] = useState<string | undefined>(myVote);
	useEffect(() => {
		setSelected(myVote);
	}, [myVote]);

	const active = isActive(poll, now);
	const canManagePoll = canManage(role);
	const editable = active && !poll.hasVoted;
	const showResults = poll.resultsVisible;
	const total = poll.totalVotes;
	const participation = poll.participation;
	// const { counts, total, participation } = results(poll);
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

	return (
		<article
			lang={locale}
			dir={locale === "ar" ? "rtl" : "ltr"}
			aria-labelledby={headingId}
			className={`${PANEL} flex flex-col`}
		>
			<div className="mb-5 flex flex-wrap items-center justify-between gap-3">
				<div className="flex min-w-0 items-center gap-3">
					{poll.creator ? (
						<div
							aria-hidden="true"
							className="grid size-11 shrink-0 place-items-center rounded-full bg-[#e8efe7] text-sm font-bold text-[#245f51]"
						>
							{poll.creator.name
								.trim()
								.split(/\s+/)
								.slice(0, 2)
								.map((part) => part[0]?.toUpperCase())
								.join("")}
						</div>
					) : null}

					<div className="min-w-0">
						<p className="truncate text-sm font-bold">
							{poll.creator?.name ?? "Unknown member"}
						</p>

						<p className={`text-xs ${MUTED}`}>
							{poll.creator?.role ?? ""}
						</p>
					</div>
				</div>

				<div className="flex shrink-0 items-center gap-1">
					<span
						className={`rounded-lg px-2 py-1.5 text-xs font-bold ${active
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

							<div className="absolute inset-e-0 top-12 z-30 grid w-44 gap-1 rounded-xl border border-[#dce5dd] bg-white p-1.5 shadow-lg">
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
				className={`wrap-break-word text-lg leading-7 ${TITLE}`}
			>
				{poll.question}
			</h3>

			{poll.description && (
				<p dir="auto" className={`my-1 wrap-break-word text-sm leading-6 ${MUTED}`}>
					{poll.description}
				</p>
			)}

			<ChoicePoll.Root
				value={displayedVote ? [displayedVote] : []}
				onValueChange={(value) => {
					const optionId = Array.isArray(value) ? value[0] : value;
					setSelected(optionId || undefined);
				}}
				disabled={!editable}
				hasVoted={poll.hasVoted}
				showResults={poll.resultsVisible}
				votes={
					poll.resultsVisible
						? Object.fromEntries(
							poll.options.map((option) => [
								option.id,
								option.votes,
							]),
						)
						: {}
				}
			>
				<ChoicePoll.Options
					aria-label={interpolate(copy.votingOptions, {
						question: poll.question,
					})}
					aria-disabled={!editable}
				>
					{poll.options.map((option) => {
						const count = option.votes;

						return (
							<ChoicePoll.Option
								key={option.id}
								value={option.id}
								className={`min-h-14 min-w-0 overflow-hidden border-[#dce5dd] bg-white p-3 text-start text-sm shadow-none hover:border-[#245f51] hover:bg-[#f7faf7] disabled:cursor-default disabled:opacity-100 disabled:hover:border-[#dce5dd] disabled:hover:bg-white data-[selected=true]:border-[#245f51] data-[selected=true]:bg-[#f3f8f4] motion-reduce:transition-none [&>span[aria-hidden=true]]:bg-[#e8efe7] [&>span[aria-hidden=true]]:motion-reduce:transition-none ${FOCUS}`}
							>
								<ChoicePoll.Indicator className="border-[#7b8c81] bg-white text-[#245f51] motion-reduce:transition-none group-data-[selected=true]:border-[#245f51] group-data-[selected=true]:bg-[#245f51] group-data-[selected=true]:text-white" />

								<ChoicePoll.Label className="min-w-0 wrap-break-word">
									<bdi>{option.label}</bdi>
									{option.isMyVote && (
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

				{showResults && (
					<ChoicePoll.Footer className={`mt-auto flex-wrap gap-2 ${MUTED}`}>
						<span>
							{interpolate(copy.membersVoted, {
								total: format.number.format(total),
								members: format.number.format(poll.eligibleMembers),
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
								onClick={async () => {
									if (selected !== undefined) {
										await onVote(poll.id, selected);
									}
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

				{active && poll.hasVoted && (
					<button
						type="button"
						className={`${SECONDARY} mt-3`}
						onClick={async () => {
							await onVote(poll.id, null);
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
