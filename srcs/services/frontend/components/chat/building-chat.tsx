"use client";

import { ArrowLeft, Info, MessageSquarePlus, Pin, Search, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BuildingLogo } from "@/components/ui/building-logo";
import { searchText } from "@/components/workspace/my-buildings";
import type { ChatAttachment, ChatConversation, ChatData, ChatDialog, ChatDraft } from "@/lib/chat/mock-chat";
import type { MockBuilding } from "@/lib/explore/mock-buildings";
import { useLanguage } from "@/lib/langs/language-provider";
import { ChatComposer } from "./chat-composer";
import { ChatDialogs } from "./chat-dialogs";
import { ChatMessages } from "./chat-messages";

const emptyDraft: ChatDraft = { text: "", attachment: null };
const imageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];

export function BuildingChat({ building, data }: { building: MockBuilding; data: ChatData }) {
	const { lang, t } = useLanguage();
	const chat = t.chat;
	const [conversations, setConversations] = useState(data.conversations);
	const [activeId, setActiveId] = useState("building-group");
	const [mobileOpen, setMobileOpen] = useState(false);
	const [query, setQuery] = useState("");
	const [drafts, setDrafts] = useState<Record<string, ChatDraft>>({});
	const [dialog, setDialog] = useState<ChatDialog | null>(null);
	const [fileError, setFileError] = useState("");
	const [lastAddedMessageId, setLastAddedMessageId] = useState("");
	const fileReader = useRef<FileReader | null>(null);
	const [readingFile, setReadingFile] = useState(false);
	const nextMessageId = useRef(1);
	const focusTarget = useRef<"list" | "conversation" | null>(null);
	const conversationHeading = useRef<HTMLHeadingElement>(null);
	const activeConversation = conversations.find((conversation) => conversation.id === activeId) ?? conversations[0];
	const activeMember = data.members.find((member) => member.id === activeConversation.memberId);
	const draft = drafts[activeId] ?? emptyDraft;
	const terms = searchText(query).trim().split(/\s+/).filter(Boolean);
	const time = new Intl.DateTimeFormat(lang, { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Casablanca" });
	const number = new Intl.NumberFormat(lang);
	const visibleConversations = conversations.filter((conversation) => {
		const member = data.members.find((item) => item.id === conversation.memberId);
		const searchable = searchText(member ? `${member.name} ${member.apartment ?? ""}` : `${chat.buildingGroup} ${building.name}`);
		return terms.every((term) => searchable.includes(term));
	});

	useEffect(() => {
		return () => {
			fileReader.current?.abort();
		};
	}, []);

	useEffect(() => {
		if (focusTarget.current === "conversation")
			conversationHeading.current?.focus();
		if (focusTarget.current === "list")
			document.getElementById(`chat-${building.id}-${activeId}`)?.focus();
		focusTarget.current = null;
	}, [activeId, mobileOpen, building.id]);

	function openConversation(id: string) {
		focusTarget.current = "conversation";
		setActiveId(id);
		setMobileOpen(true);
		setFileError("");
		setConversations((current) => current.map((conversation) => (conversation.id === id ? { ...conversation, unread: 0 } : conversation)));
	}

	function startConversation(memberId: string) {
		const existing = conversations.find((conversation) => conversation.memberId === memberId);
		const id = existing?.id ?? `private-${memberId}`;
		if (!existing)
			setConversations((current) => [...current, { id, memberId, unread: 0, messages: [] }]);
		setDialog(null);
		openConversation(id);
	}

	function updateText(text: string) {
		setDrafts((current) => ({ ...current, [activeId]: { text, attachment: current[activeId]?.attachment ?? null } }));
	}

	function removeAttachment() {
		fileReader.current?.abort();
		setDrafts((current) => ({ ...current, [activeId]: { text: current[activeId]?.text ?? "", attachment: null } }));
		setFileError("");
	}

	function selectAttachment(file: File) {
		if (!imageTypes.includes(file.type) && file.type !== "application/pdf") {
			setFileError(chat.fileTypeError);
			return;
		}
		if (file.size > 10 * 1024 * 1024) {
			setFileError(chat.fileSizeError);
			return;
		}
		removeAttachment();
		const conversationId = activeId;
		const reader = new FileReader();
		fileReader.current = reader;
		setReadingFile(true);
		reader.onload = () => {
			if (typeof reader.result !== "string")
				return;
			const attachment: ChatAttachment = {
				type: file.type === "application/pdf" ? "pdf" : "image",
				name: file.name,
				url: reader.result,
				size: file.size,
			};
			setDrafts((current) => ({ ...current, [conversationId]: { text: current[conversationId]?.text ?? "", attachment } }));
			setReadingFile(false);
		};
		reader.onerror = () => {
			setReadingFile(false);
			setFileError(chat.fileReadError);
		};
		reader.onabort = () => {
			setReadingFile(false);
		};
		reader.readAsDataURL(file);
	}

	function sendMessage() {
		const text = draft.text.trim();
		if (readingFile || (!text && !draft.attachment))
			return;
		const message = {
			id: `local-${nextMessageId.current++}`,
			senderId: data.currentUserId,
			text,
			createdAt: new Date().toISOString(),
			...(draft.attachment ? { attachment: draft.attachment } : {}),
		};
		setConversations((current) =>
			current.map((conversation) =>
				conversation.id === activeId ? { ...conversation, messages: [...conversation.messages, message] } : conversation,
			),
		);
		setDrafts((current) => ({ ...current, [activeId]: emptyDraft }));
		setFileError("");
		setLastAddedMessageId(message.id);
	}

	function lastMessagePreview(conversation: ChatConversation) {
		const message = conversation.messages.at(-1);
		if (!message)
			return chat.noMessages;
		return message.text || (message.attachment?.type === "image" ? chat.image : (message.attachment?.name ?? ""));
	}

	return (
		<section aria-labelledby="building-chat-title" className="min-w-0">
			<h2 id="building-chat-title" className="mb-4 text-2xl font-extrabold text-[#183d35]">
				{chat.title}
			</h2>
			<div className="flex h-[calc(100dvh-14rem)] min-h-80 min-w-0 overflow-hidden rounded-2xl border border-[#dce5dd] bg-white lg:h-[calc(100dvh-13rem)]">
				<aside
					aria-labelledby="chat-conversations-title"
					className={`min-h-0 w-full shrink-0 flex-col md:flex md:w-76 md:border-e md:border-[#dce5dd] ${mobileOpen ? "hidden" : "flex"}`}
				>
					<div className="shrink-0 border-b border-[#dce5dd] p-4">
						<div className="mb-4 flex items-center justify-between gap-3">
							<h3 id="chat-conversations-title" className="font-extrabold text-[#183d35]">
								{chat.conversations}
							</h3>
							<button
								type="button"
								onClick={() => setDialog({ type: "new" })}
								aria-label={chat.newMessage}
								className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl border border-[#dce5dd] text-[#245f51] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
							>
								<MessageSquarePlus aria-hidden="true" className="size-5" />
							</button>
						</div>
						<label htmlFor={`chat-search-${building.id}`} className="sr-only">
							{chat.searchConversations}
						</label>
						<div className="relative">
							<Search aria-hidden="true" className="pointer-events-none absolute inset-s-3 top-3.5 size-4 text-[#5b6961]" />
							<input
								id={`chat-search-${building.id}`}
								type="search"
								value={query}
								onChange={(event) => setQuery(event.target.value)}
								placeholder={chat.searchConversations}
								className="h-11 w-full rounded-xl border border-[#7b8c81] bg-[#f7f8f4] pe-3 ps-10 text-base placeholder:text-[#5b6961] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-sm"
							/>
						</div>
					</div>
					<ul className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2">
						{visibleConversations.length === 0 && <li className="px-3 py-10 text-center text-sm text-[#5b6961]">{chat.noConversations}</li>}
						{visibleConversations.map((conversation) => {
							const member = data.members.find((item) => item.id === conversation.memberId);
							const lastMessage = conversation.messages.at(-1);
							const selected = conversation.id === activeId;
							return (
								<li key={conversation.id}>
									<button
										id={`chat-${building.id}-${conversation.id}`}
										type="button"
										onClick={() => openConversation(conversation.id)}
										aria-current={selected ? "true" : undefined}
										className={`flex min-h-24 w-full cursor-pointer items-center gap-3 rounded-xl border p-3 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] ${selected ? "border-[#c4d4c9] bg-[#e8efe7]" : "border-transparent hover:bg-[#f7f8f4]"}`}
									>
										<span
											aria-hidden="true"
											className="grid size-11 shrink-0 place-items-center rounded-full border border-[#dce5dd] bg-white text-xs font-extrabold text-[#245f51]"
										>
											{member ? member.initials : <BuildingLogo className="size-9" />}
										</span>
										<span className="min-w-0 flex-1">
											<span className="flex items-start justify-between gap-2">
												<span className="min-w-0 truncate text-sm font-extrabold text-[#183d35]">
													<bdi>{member?.name ?? chat.buildingGroup}</bdi>
												</span>
												{lastMessage && (
													<time dateTime={lastMessage.createdAt} className="shrink-0 text-xs text-[#5b6961]">
														{lastMessage.timeLabel ?? time.format(new Date(lastMessage.createdAt))}
													</time>
												)}
											</span>
											<span className="mt-1 flex items-center justify-between gap-2 text-xs text-[#5b6961]">
												<span className="truncate">
													<bdi>{lastMessagePreview(conversation)}</bdi>
												</span>
												{conversation.unread > 0 && (
													<span
														aria-label={chat.unread.replace("{count}", number.format(conversation.unread))}
														className="grid min-w-5 shrink-0 place-items-center rounded-full bg-[#183d35] px-1 py-0.5 text-xs font-bold text-white"
													>
														{number.format(conversation.unread)}
													</span>
												)}
											</span>
											<span className="mt-1 flex items-center gap-1 text-xs text-[#5b6961]">
												{member ? (
													member.apartment ? (
														chat.apartment.replace("{number}", member.apartment)
													) : (
														t.myBuildings.roles[member.role]
													)
												) : (
													<>
														<Pin aria-hidden="true" className="size-3" />
														<bdi className="truncate">{building.name}</bdi>
													</>
												)}
											</span>
										</span>
									</button>
								</li>
							);
						})}
					</ul>
				</aside>

				<div className={`min-h-0 min-w-0 flex-1 flex-col md:flex ${mobileOpen ? "flex" : "hidden"}`}>
					<header className="flex shrink-0 items-center gap-3 border-b border-[#dce5dd] px-3 py-3 sm:px-4">
						<button
							type="button"
							onClick={() => {
								focusTarget.current = "list";
								setMobileOpen(false);
							}}
							aria-label={chat.backToConversations}
							className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-[#245f51] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] md:hidden"
						>
							<ArrowLeft aria-hidden="true" className="size-5 rtl:rotate-180" />
						</button>
						<span
							aria-hidden="true"
							className="grid size-10 shrink-0 place-items-center rounded-full bg-[#e8efe7] text-xs font-extrabold text-[#245f51]"
						>
							{activeMember ? activeMember.initials : <Users className="size-5" />}
						</span>
						<div className="min-w-0 flex-1">
							<h3
								ref={conversationHeading}
								tabIndex={-1}
								className="rounded text-sm font-extrabold text-[#183d35] wrap-break-word focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
							>
								<bdi>{activeMember?.name ?? building.name}</bdi>
							</h3>
							<p className="mt-1 text-xs text-[#5b6961]">
								{activeMember
									? (activeMember.apartment
											? chat.apartment.replace("{number}", activeMember.apartment)
											: t.myBuildings.roles[activeMember.role]) +
										" · " +
										chat.privateConversation
									: chat.memberCount.replace("{count}", number.format(data.members.length))}
							</p>
						</div>
						{!activeMember && (
							<button
								type="button"
								onClick={() => setDialog({ type: "members" })}
								aria-label={chat.groupInfo}
								className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-[#245f51] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
							>
								<Info aria-hidden="true" className="size-5" />
							</button>
						)}
					</header>
					<ChatMessages
						conversation={activeConversation}
						members={data.members}
						currentUserId={data.currentUserId}
						mobileOpen={mobileOpen}
						onPreview={(attachment) => setDialog({ type: "attachment", attachment })}
					/>
					<ChatComposer
						key={activeId}
						draft={draft}
						error={fileError}
						readingFile={readingFile}
						onPreview={(attachment) => setDialog({ type: "attachment", attachment })}
						onTextChange={updateText}
						onAttach={selectAttachment}
						onRemove={removeAttachment}
						onSend={sendMessage}
					/>
					<p role="status" aria-atomic="true" className="sr-only">
						<span key={lastAddedMessageId}>{lastAddedMessageId ? chat.messageAddedToPreview : ""}</span>
					</p>
				</div>
			</div>
			<ChatDialogs
				dialog={dialog}
				members={data.members}
				currentUserId={data.currentUserId}
				buildingId={building.id}
				onClose={() => setDialog(null)}
				onStart={startConversation}
			/>
		</section>
	);
}
