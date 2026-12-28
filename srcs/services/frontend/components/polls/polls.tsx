"use client";

import {
	getPolls,
	createPoll as createPollApi,
	submitVote,
	closePoll,
	deletePoll,
	type ApiPoll,
} from "../../lib/api/poll-api";
import { useEffect, useState } from "react";
import Dialog from "./poll-dialog";
import PollForm, { type PollFormCopy } from "./poll-form";
import PollCard, { type PollCardCopy, type PollLocale } from "./poll-card";
import {
	DANGER,
	FOCUS,
	MUTED,
	PANEL,
	PRIMARY,
	SECONDARY,
	TITLE,
	canManage,
	hasNeverReceivedVotes,
	isActive,
	type Draft,
	type Filter,
	type Modal,
	type Poll,
	type Role,
} from "./poll-shared";

type NoticeKey =
	| "voteCancelled"
	| "voteAdded"
	| "voteUpdated"
	| "pollPublished"
	| "pollClosed"
	| "pollDeleted";

type ErrorKey =
	| "voteClosed"
	| "invalidOption"
	| "noVoteToCancel"
	| "manageDenied"
	| "closingDateInPast"
	| "alreadyClosed"
	| "deleteWithVotes";

type PollsCopy = {
	title: string;
	description: string;
	previewAs: string;
	createPoll: string;
	activePolls: string;
	closedPolls: string;
	myVotes: string;
	filterPolls: string;
	filters: Record<Filter, string>;
	pollCountOne: string;
	pollCountOther: string;
	buildingPolls: string;
	empty: Record<Filter, string> & {
		managerHint: string;
		memberHint: string;
	};
	viewAllPolls: string;
	roles: Partial<Record<Role, string>>;
	notices: Record<NoticeKey, string>;
	errors: Record<ErrorKey, string>;
	dialog: {
		closeTitle: string;
		deleteTitle: string;
		closeDescription: string;
		deleteDescription: string;
		cancel: string;
		closePoll: string;
		deletePoll: string;
		closeDialog: string;
	};
};

type PollsProps = {
	buildingId: string;
	role: Role;
	locale: PollLocale;
	copy: {
		polls: PollsCopy;
		pollCard: PollCardCopy;
		pollForm: PollFormCopy;
	};
};

const FILTERS = ["all", "active", "closed"] as const;

export default function Polls({
	buildingId,
	role,
	locale,
	copy,
}: PollsProps) {
	const t = copy.polls;

	// const [polls, setPolls] = useState(() => initialPolls(INITIAL_DATE));
	// const [now, setNow] = useState(INITIAL_DATE);
	const [filter, setFilter] = useState<Filter>("all");
	const [modal, setModal] = useState<Modal | null>(null);
	const [notice, setNotice] = useState<NoticeKey | null>(null);
	const [error, setError] = useState<ErrorKey | null>(null);
	const [polls, setPolls] = useState<Poll[]>([]);
	const [loading, setLoading] = useState(true);
	const [apiError, setApiError] = useState<string | null>(null);

	const [now, setNow] = useState(() => Date.now());

	useEffect(() => {
		const nextClose = Math.min(
			...polls
				.filter((poll) => isActive(poll, now))
				.map((poll) => poll.closesAt),
		);
		const refresh = () => setNow(Date.now());

		const timer = Number.isFinite(nextClose)
			? window.setTimeout(
				refresh,
				Math.min(
					2_147_483_647,
					Math.max(0, nextClose - Date.now()) + 25,
				),
			)
			: undefined;

		window.addEventListener("focus", refresh);
		document.addEventListener("visibilitychange", refresh);

		return () => {
			if (timer !== undefined) window.clearTimeout(timer);
			window.removeEventListener("focus", refresh);
			document.removeEventListener("visibilitychange", refresh);
		};
	}, [polls, now]);

	useEffect(() => {
		let cancelled = false;

		async function loadPolls() {
			try {
				setLoading(true);
				setApiError(null);

				const data = await getPolls(buildingId);

				if (cancelled) return;

				setPolls(data.map(mapApiPoll));
			} catch (error) {
				if (!cancelled) {
					setApiError(
						error instanceof Error
							? error.message
							: "Unable to load polls.",
					);
				}
			} finally {
				if (!cancelled) setLoading(false);
			}
		}

		loadPolls();

		return () => {
			cancelled = true;
		};
	}, [buildingId]);

	const formatNumber = new Intl.NumberFormat(locale);
	const manager = canManage(role);
	const activeCount = polls.filter((poll) => isActive(poll, now)).length;
	const mine = polls.filter((poll) => poll.hasVoted).length;

	const visible = polls
		.filter(
			(poll) =>
				filter === "all" ||
				(filter === "active"
					? isActive(poll, now)
					: !isActive(poll, now)),
		)
		.sort(
			(a, b) =>
				Number(isActive(b, now)) - Number(isActive(a, now)) ||
				b.createdAt - a.createdAt,
		);

	const target =
		modal && "pollId" in modal
			? polls.find((poll) => poll.id === modal.pollId)
			: undefined;

	const isDelete = modal?.kind === "delete";
	const cannotDelete =
		isDelete && target !== undefined && !hasNeverReceivedVotes(target);

	const metrics = [
		{ key: "active", label: t.activePolls, count: activeCount },
		{
			key: "closed",
			label: t.closedPolls,
			count: polls.length - activeCount,
		},
		{ key: "mine", label: t.myVotes, count: mine },
	];

	const visibleCount = (
		visible.length === 1 ? t.pollCountOne : t.pollCountOther
	).replace("{count}", formatNumber.format(visible.length));

	function mapApiPoll(poll: ApiPoll): Poll {
		return {
			id: poll.id,
			question: poll.question,
			description: poll.description ?? "",
			createdBy: poll.createdBy,
			createdAt: new Date(poll.createdAt).getTime(),
			closesAt: new Date(poll.closesAt).getTime(),
			closedAt: poll.closedAt
				? new Date(poll.closedAt).getTime()
				: undefined,
			options: poll.options,
			myVote: poll.myVote ?? undefined,
			hasVoted: poll.hasVoted,
			eligibleMembers: poll.eligibleMembers,
			totalVotes: poll.totalVotes,
			participation: poll.participation,
			resultsVisible: poll.resultsVisible,
			creator: poll.creator,
		};
	}

	function announce(message: NoticeKey) {
		setNotice(message);
		setError(null);
	}

	function open(next: Modal) {
		setError(null);
		setNow(Date.now());
		setModal(next);
	}

	function dismiss() {
		setModal(null);
		setError(null);
	}

	async function vote(
		pollId: string,
		optionId: string | null,
	): Promise<boolean> {
		try {
			setApiError(null);

			await submitVote(buildingId, pollId, optionId);

			const data = await getPolls(buildingId);
			setPolls(data.map(mapApiPoll));

			announce(optionId === null ? "voteCancelled" : "voteAdded");

			return true;
		} catch (error) {
			setApiError(
				error instanceof Error ? error.message : "Vote failed.",
			);
			return false;
		}
	}

	async function save(draft: Draft) {
		try {
			setApiError(null);

			await createPollApi(buildingId, {
				question: draft.question,
				description: draft.description,
				options: draft.options,
				closesAt: new Date(draft.closesAt).toISOString(),
			});

			const data = await getPolls(buildingId);
			setPolls(data.map(mapApiPoll));

			setFilter("all");
			announce("pollPublished");
			dismiss();
		} catch (error) {
			throw new Error(
				error instanceof Error ? error.message : "Unable to create poll.",
			);
		}
	}
	async function confirm() {
		if (!target || !role || !canManage(role)) return;

		try {
			setApiError(null);

			if (modal?.kind === "close") {
				await closePoll(buildingId, target.id);
				announce("pollClosed");
			} else if (modal?.kind === "delete") {
				await deletePoll(buildingId, target.id);
				announce("pollDeleted");
			}

			const data = await getPolls(buildingId);
			setPolls(data.map(mapApiPoll));

			dismiss();
		} catch (error) {
			setApiError(
				error instanceof Error ? error.message : "Operation failed.",
			);
		}
	}

	return (
		<section
			lang={locale}
			dir={locale === "ar" ? "rtl" : "ltr"}
			aria-labelledby="polls-heading"
			className="min-w-0 bg-[#f7f8f4] text-[#1f2925]"
		>
			<div className="mx-auto max-w-7xl">
				<div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
					<div className="min-w-0">
						<h1
							id="polls-heading"
							tabIndex={-1}
							className={`text-3xl ${TITLE} ${FOCUS}`}
						>
							{t.title}
						</h1>
						<p className={`mt-2 text-sm leading-7 ${MUTED}`}>
							{t.description}
						</p>
					</div>

					<div className="flex flex-wrap items-end gap-3 sm:items-center">
						{/* <label
							className={`flex min-w-0 flex-col gap-1 text-sm font-bold sm:flex-row sm:items-center sm:gap-2 ${MUTED}`}
						>
							<span>{t.previewAs}</span>
							<select
								className={FIELD}
								value={role}
								onChange={(event) => {
									setRole(event.currentTarget.value as Role);
									setNotice(null);
									setNow(Date.now());
									dismiss();
								}}
							>
								{ROLES.map((item) => (
									<option key={item} value={item}>
										{t.roles[item] ?? PEOPLE[item].label}
									</option>
								))}
							</select>
						</label> */}

						{manager && (
							<button
								type="button"
								className={PRIMARY}
								onClick={() => open({ kind: "create" })}
							>
								{t.createPoll}
							</button>
						)}
					</div>
				</div>

				<dl className="mb-7 grid gap-3 sm:grid-cols-3">
					{metrics.map(({ key, label, count }) => (
						<div key={key} className={`${PANEL} py-4`}>
							<dt className={`text-sm font-semibold ${MUTED}`}>
								{label}
							</dt>
							<dd
								className={`mt-2 text-2xl tabular-nums ${TITLE}`}
							>
								{formatNumber.format(count)}
							</dd>
						</div>
					))}
				</dl>

				<div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#dce5dd] pb-4">
					<div
						role="group"
						aria-label={t.filterPolls}
						className="flex flex-wrap gap-2"
					>
						{FILTERS.map((value) => (
							<button
								key={value}
								type="button"
								aria-pressed={filter === value}
								className={
									filter === value ? PRIMARY : SECONDARY
								}
								onClick={() => setFilter(value)}
							>
								{filter === value && (
									<span aria-hidden="true">✓ </span>
								)}
								{t.filters[value]}
							</button>
						))}
					</div>
					<p className={`text-sm ${MUTED}`}>{visibleCount}</p>
				</div>

				<p
					role="status"
					aria-atomic="true"
					className={
						notice
							? "mb-5 rounded-xl border border-[#c4d4c9] bg-[#e8efe7] p-4 text-sm text-[#183d35]"
							: "sr-only"
					}
				>
					{notice ? t.notices[notice] : ""}
				</p>

				{loading && (
					<p role="status" className="mb-5 text-sm text-[#526159]">
						Loading polls...
					</p>
				)}

				{apiError && (
					<p role="alert" className="mb-5 text-sm text-red-700">
						{apiError}
					</p>
				)}

				{error && !modal && (
					<p
						role="alert"
						className="mb-5 rounded-xl bg-[#faeee8] p-4 text-sm text-[#873d2d]"
					>
						{t.errors[error]}
					</p>
				)}

				{visible.length > 0 ? (
					<section
						aria-label={t.buildingPolls}
						className="grid items-stretch gap-5 xl:grid-cols-2"
					>
						{visible.map((poll) => (
							<PollCard
								key={poll.id}
								poll={poll}
								role={role}
								now={now}
								locale={locale}
								copy={copy.pollCard}
								onVote={vote}
								onManage={(pollId, action) => {
									open({
										kind: action,
										pollId,
									});
								}}
							/>
						))}
					</section>
				) : (
					<section className={`${PANEL} text-center`}>
						<h2 className={`text-lg ${TITLE}`}>
							{t.empty[filter]}
						</h2>
						<p className={`mt-2 text-sm leading-7 ${MUTED}`}>
							{manager ? t.empty.managerHint : t.empty.memberHint}
						</p>
						{filter !== "all" && (
							<button
								type="button"
								className={`${SECONDARY} mt-5`}
								onClick={() => setFilter("all")}
							>
								{t.viewAllPolls}
							</button>
						)}
					</section>
				)}
			</div>

			{manager && modal?.kind === "create" && (
				<Dialog
					title={t.createPoll}
					locale={locale}
					closeLabel={t.dialog.closeDialog}
					onClose={dismiss}
				>
					<PollForm
						now={now}
						locale={locale}
						copy={copy.pollForm}
						onSave={save}
						onClose={dismiss}
					/>
				</Dialog>
			)}

			{manager &&
				target &&
				(modal?.kind === "close" || modal?.kind === "delete") && (
					<Dialog
						title={
							isDelete
								? t.dialog.deleteTitle
								: t.dialog.closeTitle
						}
						locale={locale}
						closeLabel={t.dialog.closeDialog}
						onClose={dismiss}
					>
						<div
							lang={locale}
							dir={locale === "ar" ? "rtl" : "ltr"}
						>
							<p className={TITLE} dir="auto">
								{target.question}
							</p>
							<p className={`mt-3 text-sm leading-7 ${MUTED}`}>
								{isDelete
									? cannotDelete
										? t.errors.deleteWithVotes
										: t.dialog.deleteDescription
									: t.dialog.closeDescription}
							</p>

							{error && (
								<p
									role="alert"
									className="mt-4 rounded-xl bg-[#faeee8] p-3 text-sm text-[#873d2d]"
								>
									{t.errors[error]}
								</p>
							)}

							<div className="mt-6 flex flex-wrap justify-end gap-3">
								<button
									type="button"
									className={SECONDARY}
									data-initial-focus
									onClick={dismiss}
								>
									{t.dialog.cancel}
								</button>
								{!cannotDelete && (
									<button
										type="button"
										className={isDelete ? DANGER : PRIMARY}
										onClick={confirm}
									>
										{isDelete
											? t.dialog.deletePoll
											: t.dialog.closePoll}
									</button>
								)}
							</div>
						</div>
					</Dialog>
				)}
		</section>
	);
}
