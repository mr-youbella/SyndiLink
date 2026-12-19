"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import type { PollLocale } from "./poll-card";
import { SECONDARY, TITLE } from "./poll-shared";

type DialogProps = {
	title: string;
	locale: PollLocale;
	closeLabel: string;
	onClose: () => void;
	children: ReactNode;
};

export default function Dialog({
	title,
	locale,
	closeLabel,
	onClose,
	children,
}: DialogProps) {
	const ref = useRef<HTMLDialogElement>(null);
	const titleId = useId();

	useEffect(() => {
		const dialog = ref.current;
		if (!dialog) return;

		const trigger = document.activeElement;
		const previousOverflow = document.body.style.overflow;

		dialog.showModal();
		dialog.querySelector<HTMLElement>("[data-initial-focus]")?.focus();
		document.body.style.overflow = "hidden";

		return () => {
			dialog.close();
			document.body.style.overflow = previousOverflow;

			if (
				trigger instanceof HTMLElement &&
				trigger.isConnected &&
				trigger.getClientRects().length > 0
			) {
				trigger.focus();
			} else {
				document.getElementById("polls-heading")?.focus();
			}
		};
	}, []);

	return (
		<dialog
			ref={ref}
			lang={locale}
			dir={locale === "ar" ? "rtl" : "ltr"}
			aria-labelledby={titleId}
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			className="fixed inset-0 m-auto max-h-[90dvh] w-11/12 max-w-xl overflow-auto rounded-2xl border border-[#dce5dd] bg-white p-5 text-[#1f2925] shadow-xl backdrop:bg-[#1f2925]/45 sm:p-6"
		>
			<div className="mb-5 flex items-center justify-between gap-3">
				<h2 id={titleId} className={`text-lg ${TITLE}`}>
					{title}
				</h2>
				<button
					type="button"
					className={`${SECONDARY} size-11 shrink-0 px-0`}
					aria-label={closeLabel}
					onClick={onClose}
				>
					<span aria-hidden="true">×</span>
				</button>
			</div>

			{children}
		</dialog>
	);
}
