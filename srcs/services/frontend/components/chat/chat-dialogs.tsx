import { Search, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { searchText } from "@/components/workspace/my-buildings";
import type { ChatDialog, ChatMember } from "@/lib/chat/mock-chat";
import { useLanguage } from "@/lib/langs/language-provider";

export function ChatDialogs({ dialog, members, currentUserId, buildingId, onClose, onStart, onDelete }: { dialog: ChatDialog | null; members: ChatMember[]; currentUserId: string; buildingId: string; onClose: () => void; onStart: (memberId: string) => void; onDelete: () => void; }) {
	const { t } = useLanguage();
	const chat = t.chat;
	const modal = useRef<HTMLDialogElement>(null);
	const cancelDelete = useRef<HTMLButtonElement>(null);
	const [query, setQuery] = useState("");
	const terms = searchText(query).trim().split(/\s+/).filter(Boolean);
	const eligibleMembers = members.filter(
		(member) => member.id !== currentUserId && terms.every((term) => searchText(`${member.name} ${member.apartment ?? ""}`).includes(term)),
	);
	const titleId = `chat-dialog-${buildingId}`;
	let title = chat.newMessage;
	if (dialog?.type === "members")
		title = chat.groupInfo;
	else if (dialog?.type === "attachment")
		title = dialog.attachment.type === "pdf" ? chat.documentPreview : chat.imagePreview;
	else if (dialog?.type === "delete")
		title = chat.deleteMessageTitle;

	useEffect(() => {
		const element = modal.current;
		if (!element)
			return;
		if (!dialog) {
			if (element.open)
				element.close();
			return;
		}
		const previousFocus = document.activeElement;
		if (!element.open)
			element.showModal();
		if (dialog.type === "delete")
			cancelDelete.current?.focus();
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			if (element.open)
				element.close();
			document.body.style.overflow = previousOverflow;
			if (dialog.type === "delete") {
				const target =
					document.getElementById(`chat-actions-${dialog.conversationId}-${dialog.messageId}`) ??
					document.getElementById(`chat-message-${dialog.conversationId}-${dialog.messageId}`);
				target?.focus();
			} else if (previousFocus instanceof HTMLElement && previousFocus.isConnected)
				previousFocus.focus();
		};
	}, [dialog]);

	return (
		<dialog
			ref={modal}
			aria-labelledby={titleId}
			aria-describedby={dialog?.type === "delete" ? `${titleId}-description` : undefined}
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			onClose={onClose}
			onClick={(event) => {
				if (event.target === event.currentTarget)
					onClose();
			}}
			className={`m-auto max-h-[85dvh] mx-auto w-11/12 lg:w-full overflow-y-auto rounded-2xl border border-[#dce5dd] bg-white p-0 text-[#1f2925] shadow-xl backdrop:bg-[#1f2925]/45 ${dialog?.type === "attachment" ? "max-w-3xl" : "max-w-lg"}`}
		>
			{dialog && (
				<div className="p-5 sm:p-6">
					<div className="mb-4 flex items-center justify-between gap-3">
						<h2 id={titleId} className="min-w-0 text-lg font-extrabold text-[#183d35]">
							{title}
						</h2>
						<button
							type="button"
							onClick={onClose}
							aria-label={t.close}
							className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-[#183d35] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
						>
							<X aria-hidden="true" className="size-5" />
						</button>
					</div>
					{dialog.type === "delete" ? (
						<>
							<p id={`${titleId}-description`} className="text-sm leading-relaxed text-[#5b6961]">
								{chat.deleteMessageHint}
							</p>
							<div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
								<button
									ref={cancelDelete}
									type="button"
									onClick={onClose}
									className="min-h-11 cursor-pointer rounded-xl border border-[#7b8c81] px-4 py-2.5 text-sm font-bold text-[#183d35] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
								>
									{chat.cancelDelete}
								</button>
								<button
									type="button"
									onClick={onDelete}
									className="min-h-11 cursor-pointer rounded-xl bg-[#873d2d] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#6e3024] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#873d2d]"
								>
									{chat.deleteMessage}
								</button>
							</div>
						</>
					) : dialog.type === "attachment" ? (
						dialog.attachment.type === "image" ? (
							<Image
								src={dialog.attachment.url}
								alt={dialog.attachment.name}
								width={960}
								height={720}
								unoptimized
								className="h-auto max-h-[65dvh] w-full rounded-xl object-contain"
							/>
						) : (
							<iframe
								src={dialog.attachment.url}
								title={dialog.attachment.name}
								className="h-[60dvh] w-full rounded-xl border border-[#dce5dd]"
							/>
						)
					) : dialog.type === "members" ? (
						<>
							<p className="mb-4 text-sm leading-relaxed text-[#5b6961]">{chat.groupInfoHint}</p>
							<ul className="divide-y divide-[#dce5dd]">
								{members.map((member) => (
									<li key={member.id} className="flex items-center gap-3 py-3">
										<span
											aria-hidden="true"
											className="grid size-10 shrink-0 place-items-center rounded-full bg-[#dce5dd] text-xs font-bold text-[#183d35]"
										>
											{member.initials}
										</span>
										<div className="min-w-0">
											<p className="text-sm font-bold wrap-break-word">
												<bdi>{member.name}</bdi>
												{member.id === currentUserId && <span className="ms-2 text-xs text-[#5b6961]">({chat.you})</span>}
											</p>
											<p className="mt-1 text-xs text-[#5b6961]">{t.myBuildings.roles[member.role]}</p>
										</div>
									</li>
								))}
							</ul>
						</>
					) : (
						<>
							<p className="mb-4 text-sm leading-relaxed text-[#5b6961]">{chat.newMessageHint}</p>
							<label htmlFor={`chat-member-search-${buildingId}`} className="sr-only">
								{chat.searchMembers}
							</label>
							<div className="relative mb-4">
								<Search aria-hidden="true" className="pointer-events-none absolute inset-s-3 top-3.5 size-4 text-[#5b6961]" />
								<input
									id={`chat-member-search-${buildingId}`}
									type="search"
									value={query}
									onChange={(event) => setQuery(event.target.value)}
									placeholder={chat.searchMembers}
									className="h-11 w-full rounded-xl border border-[#7b8c81] bg-[#f7f8f4] pe-3 ps-10 text-base placeholder:text-[#5b6961] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-sm"
								/>
							</div>
							{eligibleMembers.length === 0 ? (
								<p className="py-6 text-center text-sm text-[#5b6961]">{chat.noMembers}</p>
							) : (
								<ul className="space-y-1">
									{eligibleMembers.map((member) => (
										<li key={member.id}>
											<button
												type="button"
												onClick={() => onStart(member.id)}
												className="flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-start hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
											>
												<span
													aria-hidden="true"
													className="grid size-10 shrink-0 place-items-center rounded-full bg-[#dce5dd] text-xs font-bold text-[#183d35]"
												>
													{member.initials}
												</span>
												<span className="min-w-0">
													<span className="block text-sm font-bold text-[#183d35] wrap-break-word">
														<bdi>{member.name}</bdi>
													</span>
													<span className="mt-1 block text-xs text-[#5b6961]">
														{member.apartment ? chat.apartment.replace("{number}", member.apartment) : t.myBuildings.roles[member.role]}
													</span>
												</span>
											</button>
										</li>
									))}
								</ul>
							)}
						</>
					)}
				</div>
			)}
		</dialog>
	);
}
