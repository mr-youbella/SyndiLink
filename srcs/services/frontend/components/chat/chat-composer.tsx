import { Popover } from "@base-ui/react/popover";
import { FileText, ImagePlus, Paperclip, Send, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import type { ChatAttachment, ChatDraft } from "@/lib/chat/mock-chat";
import { useLanguage } from "@/lib/langs/language-provider";

export function ChatComposer({ draft, error, readingFile, onPreview, onTextChange, onAttach, onRemove, onSend, }: { draft: ChatDraft; error: string; readingFile: boolean; onPreview: (attachment: ChatAttachment) => void; onTextChange: (text: string) => void; onAttach: (file: File) => void; onRemove: () => void; onSend: () => void; }) {
	const { t } = useLanguage();
	const chat = t.chat;
	const [menuOpen, setMenuOpen] = useState(false);
	const messageInput = useRef<HTMLTextAreaElement>(null);
	const imageInput = useRef<HTMLInputElement>(null);
	const pdfInput = useRef<HTMLInputElement>(null);
	const canSend = !readingFile && (draft.text.trim().length > 0 || draft.attachment !== null);

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				if (canSend) {
					onSend();
					messageInput.current?.focus();
				}
			}}
			className="shrink-0 border-t border-[#dce5dd] bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-4"
		>
			{draft.attachment && (
				<div className="mb-3 flex min-w-0 items-center gap-3 rounded-xl border border-[#dce5dd] bg-[#f7f8f4] p-2.5">
					{draft.attachment.type === "image" ? (
						<Image
							src={draft.attachment.url}
							alt={draft.attachment.name}
							width={56}
							height={56}
							unoptimized
							className="size-14 shrink-0 rounded-lg object-cover"
						/>
					) : (
						<FileText aria-hidden="true" className="size-8 shrink-0 text-[#245f51]" />
					)}
					<div className="min-w-0 flex-1">
						<p dir="auto" className="truncate text-xs font-bold text-[#183d35]">
							{draft.attachment.name}
						</p>
						<p className="mt-1 text-xs text-[#5b6961]">{draft.attachment.type === "pdf" ? "PDF" : chat.image}</p>
						{draft.attachment.type === "pdf" && (
							<button
								type="button"
								onClick={() => {
									if (draft.attachment)
										onPreview(draft.attachment);
								}}
								className="mt-1 block w-fit rounded text-xs font-bold text-[#245f51] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
							>
								{chat.openDocument}
							</button>
						)}
					</div>
					<button
						type="button"
						onClick={onRemove}
						aria-label={chat.removeAttachment}
						className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-[#5b6961] hover:bg-[#dce5dd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
					>
						<X aria-hidden="true" className="size-4" />
					</button>
				</div>
			)}
			{readingFile && (
				<p role="status" className="mb-3 text-xs text-[#5b6961]">
					{chat.readingFile}
				</p>
			)}
			{error && (
				<p role="alert" className="mb-3 text-xs font-semibold leading-relaxed text-[#794b37]">
					{error}
				</p>
			)}
			<div className="flex items-end gap-2">
				<Popover.Root open={menuOpen} onOpenChange={setMenuOpen}>
					<Popover.Trigger
						aria-label={chat.addAttachment}
						className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl border border-[#dce5dd] text-[#245f51] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
					>
						<Paperclip aria-hidden="true" className="size-5" />
					</Popover.Trigger>
					<Popover.Portal>
						<Popover.Positioner side="top" align="start" sideOffset={8} collisionPadding={12} className="z-50">
							<Popover.Popup className="w-56 rounded-xl border border-[#dce5dd] bg-white p-2 text-[#183d35] shadow-lg">
								<Popover.Title className="sr-only">{chat.addAttachment}</Popover.Title>
								<button
									type="button"
									onClick={() => {
										setMenuOpen(false);
										imageInput.current?.click();
									}}
									className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-lg px-3 text-start text-sm font-semibold hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
								>
									<ImagePlus aria-hidden="true" className="size-4" />
									{chat.addImage}
								</button>
								<button
									type="button"
									onClick={() => {
										setMenuOpen(false);
										pdfInput.current?.click();
									}}
									className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-lg px-3 text-start text-sm font-semibold hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
								>
									<FileText aria-hidden="true" className="size-4" />
									{chat.addPdf}
								</button>
							</Popover.Popup>
						</Popover.Positioner>
					</Popover.Portal>
				</Popover.Root>
				<input
					ref={imageInput}
					type="file"
					accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
					hidden
					onChange={(event) => {
						const file = event.target.files?.[0];
						if (file)
							onAttach(file);
						event.target.value = "";
					}}
				/>
				<input
					ref={pdfInput}
					type="file"
					accept="application/pdf"
					hidden
					onChange={(event) => {
						const file = event.target.files?.[0];
						if (file)
							onAttach(file);
						event.target.value = "";
					}}
				/>
				<textarea
					ref={messageInput}
					aria-label={chat.messageInput}
					placeholder={chat.messagePlaceholder}
					rows={1}
					maxLength={5000}
					value={draft.text}
					onChange={(event) => onTextChange(event.target.value)}
					onKeyDown={(event) => {
						if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
							event.preventDefault();
							if (canSend)
								onSend();
						}
					}}
					className="max-h-36 min-h-11 min-w-0 flex-1 resize-y rounded-xl border border-[#7b8c81] bg-[#f7f8f4] px-3 py-2.5 text-base leading-relaxed text-[#1f2925] placeholder:text-[#5b6961] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-sm"
				/>
				<button
					type="submit"
					disabled={!canSend}
					aria-label={chat.send}
					className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl bg-[#183d35] text-white hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] disabled:cursor-not-allowed disabled:bg-[#dce5dd] disabled:text-[#5b6961]"
				>
					<Send aria-hidden="true" className="size-4 rtl:-scale-x-100" />
				</button>
			</div>
		</form>
	);
}
