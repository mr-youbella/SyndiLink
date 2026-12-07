import { Download, ExternalLink, FileText, MessageCircle } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import type { ChatAttachment, ChatConversation, ChatMember } from "@/lib/chat/mock-chat";
import { useLanguage } from "@/lib/langs/language-provider";

export function ChatMessages({ conversation, members, currentUserId, mobileOpen, onPreview, }: { conversation: ChatConversation; members: ChatMember[]; currentUserId: string; mobileOpen: boolean; onPreview: (attachment: ChatAttachment) => void; }) {
	const { lang, t } = useLanguage();
	const chat = t.chat;
	const history = useRef<HTMLOListElement>(null);
	const date = new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Casablanca" });
	const time = new Intl.DateTimeFormat(lang, { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Casablanca" });
	const number = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 });

	useEffect(() => {
		if (history.current)
			history.current.scrollTop = history.current.scrollHeight;
	}, [conversation.id, conversation.messages.length, mobileOpen]);

	return (
		<ol
			ref={history}
			aria-label={chat.messageHistory}
			tabIndex={0}
			className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-[#f7f8f4] p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#245f51] sm:p-5"
		>
			{conversation.messages.length === 0 && (
				<li className="grid h-full content-center justify-items-center gap-3 px-3 text-center">
					<MessageCircle aria-hidden="true" className="size-8 text-[#5b6961]" />
					<p className="text-sm font-bold text-[#183d35]">{chat.emptyConversation}</p>
					<p className="max-w-xs text-xs leading-relaxed text-[#5b6961]">{chat.emptyConversationHint}</p>
				</li>
			)}
			{conversation.messages.map((message, index) => {
				const sender = members.find((member) => member.id === message.senderId);
				const outgoing = message.senderId === currentUserId;
				const day = message.dateLabel ?? date.format(new Date(message.createdAt));
				const previous = conversation.messages[index - 1];
				const showDate = !previous || (previous.dateLabel ?? date.format(new Date(previous.createdAt))) !== day;
				const attachment = message.attachment;

				return (
					<li key={message.id}>
						{showDate && <p className="mb-5 text-center text-xs font-semibold text-[#5b6961]">{day}</p>}
						<div className={`flex items-end gap-2 ${outgoing ? "justify-end" : "justify-start"}`}>
							{!outgoing && (
								<span
									aria-hidden="true"
									className="grid size-8 shrink-0 place-items-center rounded-full border border-[#dce5dd] bg-white text-xs font-bold text-[#245f51]"
								>
									{sender?.initials}
								</span>
							)}
							<article
								className={`min-w-0 max-w-4/5 rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 ${outgoing ? "rounded-ee-sm bg-[#183d35] text-white" : "rounded-es-sm border border-[#dce5dd] bg-white text-[#1f2925]"}`}
							>
								<p className={`mb-1 text-xs font-bold ${outgoing ? "text-white" : "text-[#245f51]"}`}>
									<bdi>{outgoing ? chat.you : sender?.name}</bdi>
								</p>
								{message.text && (
									<p dir="auto" className="whitespace-pre-wrap text-start text-sm leading-relaxed wrap-anywhere">
										{message.text}
									</p>
								)}
								{attachment?.type === "image" && (
									<button
										type="button"
										onClick={() => onPreview(attachment)}
										aria-label={chat.openImage.replace("{name}", attachment.name)}
										className="mt-2 block max-w-full cursor-pointer overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c47e65]"
									>
										<Image
											src={attachment.url}
											alt={attachment.name}
											width={320}
											height={220}
											unoptimized
											className="h-auto w-auto max-h-52 max-w-full rounded-xl object-cover"
										/>
									</button>
								)}
								{attachment?.type === "pdf" && (
									<div className="mt-2 w-64 max-w-full rounded-xl border border-[#dce5dd] bg-[#f7f8f4] p-3 text-[#183d35]">
										<div className="flex min-w-0 items-center gap-2">
											<FileText aria-hidden="true" className="size-7 shrink-0 text-[#245f51]" />
											<div className="min-w-0">
												<p dir="auto" className="truncate text-sm font-bold" title={attachment.name}>
													{attachment.name}
												</p>
												<p className="mt-1 text-xs text-[#5b6961]">PDF · {number.format(attachment.size / 1024)} KB</p>
											</div>
										</div>
										<div className="mt-2 flex flex-wrap gap-2">
											<button
												type="button"
												onClick={() => onPreview(attachment)}
												className="flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-bold hover:bg-[#dce5dd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
											>
												<ExternalLink aria-hidden="true" className="size-3.5" />
												{chat.openDocument}
											</button>
											<a
												href={attachment.url}
												download={attachment.name}
												className="flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-bold hover:bg-[#dce5dd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
											>
												<Download aria-hidden="true" className="size-3.5" />
												{chat.download}
											</a>
										</div>
									</div>
								)}
								<time
									dateTime={message.createdAt}
									className={`mt-1.5 block text-end text-xs ${outgoing ? "text-white/80" : "text-[#5b6961]"}`}
								>
									{message.timeLabel ?? time.format(new Date(message.createdAt))}
								</time>
							</article>
						</div>
					</li>
				);
			})}
		</ol>
	);
}
