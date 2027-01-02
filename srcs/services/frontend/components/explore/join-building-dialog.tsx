"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { developmentUserId } from "@/lib/buildings/buildings";
import type { ExploreBuilding, ExploreBuildingDetails } from "@/lib/explore/buildings";
import { useLanguage } from "@/lib/langs/language-provider";

export function JoinBuildingDialog({ building, onClose, onUpdate }: { building: ExploreBuilding; onClose: () => void; onUpdate: (building: ExploreBuilding) => void }) {
	const { lang, t } = useLanguage();
	const copy = t.explore;
	const dialogRef = useRef<HTMLDialogElement>(null);
	const [details, setDetails] = useState<ExploreBuildingDetails | null>(null);
	const [hasLoadError, setHasLoadError] = useState(false);
	const [selectedApartments, setSelectedApartments] = useState<string[]>([]);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState("");
	const origin = process.env.NEXT_PUBLIC_BUILDINGS_WS_ORIGIN || "";
	const isMember = details?.members.some((member) => member.status === "active");
	const isPending = details?.join_requests.some((request) => request.status === "pending");
	const number = new Intl.NumberFormat(lang);
	const floors = [...new Set(details?.apartments.map((apartment) => apartment.floor_number) ?? [])].sort((first, second) => first - second);

	useEffect(() => {
		const dialog = dialogRef.current;
		const previousFocus = document.activeElement;
		const previousOverflow = document.body.style.overflow;
		const controller = new AbortController();
		dialog?.showModal();
		document.body.style.overflow = "hidden";

		async function loadApartments() {
			try {
				const response = await fetch(`${origin}/api/buildings/${building.id}?scope=explore`, { headers: { "x-user-id": developmentUserId }, cache: "no-store", signal: controller.signal });

				if (!response.ok)
					throw new Error("Building apartments could not be loaded.");

				const result: { success: boolean; data: ExploreBuildingDetails } = await response.json();

				if (!result.success)
					throw new Error("Building apartments could not be loaded.");

				setDetails(result.data);
			} catch {
				if (!controller.signal.aborted)
					setHasLoadError(true);
			}
		}

		void loadApartments();

		return () => {
			controller.abort();
			dialog?.close();
			document.body.style.overflow = previousOverflow;

			if (previousFocus instanceof HTMLElement && previousFocus.isConnected && !previousFocus.matches(":disabled"))
				previousFocus.focus();
			else
				(document.getElementById("building-results") ?? document.getElementById("building-title"))?.focus();
		};
	}, [building.id, origin]);

	function closeDialog() {
		if (isSubmitting)
			return;

		if (details)
			onUpdate(details);

		onClose();
	}

	async function sendRequest(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();

		if (!details || isSubmitting || isMember || isPending)
			return;

		if (selectedApartments.some((id) => !details.apartments.some((apartment) => apartment.id === id))) {
			setError(copy.invalidApartments);
			return;
		}

		setIsSubmitting(true);
		setError("");

		try {
			const response = await fetch(`${origin}/api/buildings/requests`, {
				method: "POST",
				headers: { "Content-Type": "application/json", "x-user-id": developmentUserId },
				body: JSON.stringify({ id: building.id, apartmentIds: selectedApartments }),
			});
			const result: { success: boolean } = await response.json();

			if (response.status === 201 && result.success) {
				onUpdate({ ...details, join_requests: [{ status: "pending" }] });
				onClose();
				return;
			}

			if (response.status === 409) {
				const latestResponse = await fetch(`${origin}/api/buildings/${building.id}?scope=explore`, { headers: { "x-user-id": developmentUserId }, cache: "no-store" });

				if (!latestResponse.ok)
					throw new Error("Building status could not be loaded.");

				const latest: { data: ExploreBuildingDetails } = await latestResponse.json();

				if (latest.data.members.some((member) => member.status === "active") || latest.data.join_requests.some((request) => request.status === "pending")) {
					onUpdate(latest.data);
					onClose();
					return;
				}
			}

			setError(response.status === 400 ? copy.invalidApartments : copy.requestError);
		} catch {
			setError(copy.requestError);
		} finally {
			setIsSubmitting(false);
		}
	}

	return (
		<dialog ref={dialogRef} aria-labelledby="join-building-title" aria-describedby="join-building-description" onCancel={(event) => { event.preventDefault(); closeDialog(); }} onClick={(event) => {
			if (event.target === event.currentTarget)
				closeDialog();
		}} className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-[#dce5dd] bg-white p-5 text-[#183d35] shadow-xl backdrop:bg-[#183d35]/50 sm:p-6" dir={lang === "ar" ? "rtl" : "ltr"}>
			<div className="flex items-start justify-between gap-3">
				<div>
					<h2 id="join-building-title" className="text-xl font-extrabold">{t.buildingDetails.join}</h2>
					<p className="mt-1 text-sm text-[#5b6961]"><bdi>{building.name}</bdi></p>
				</div>
				<button type="button" onClick={closeDialog} disabled={isSubmitting} aria-label={t.close} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl border border-[#dce5dd] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] disabled:cursor-wait"><X aria-hidden="true" className="size-5" /></button>
			</div>
			<p id="join-building-description" className="mt-4 text-sm leading-relaxed text-[#5b6961]">{copy.apartmentsOptional}</p>

			{hasLoadError && <p role="alert" className="mt-5 text-sm text-[#873d2d]">{copy.apartmentsError}</p>}
			{!details && !hasLoadError && <p role="status" className="mt-5 text-sm text-[#5b6961]">{copy.apartmentsLoading}</p>}
			{details && isMember && <Link href={`/${lang}/buildings/${building.code}`} className="mt-5 flex min-h-11 items-center justify-center rounded-xl bg-[#183d35] px-4 py-2 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]">{copy.openBuilding}</Link>}
			{details && !isMember && isPending && <p role="status" className="mt-5 rounded-xl bg-[#dce5dd] p-4 text-sm font-bold">{copy.pendingRequest}</p>}
			{details && !isMember && !isPending && (
				<form onSubmit={sendRequest} aria-busy={isSubmitting} className="mt-5">
					<fieldset disabled={isSubmitting}>
						<legend className="mb-3 text-sm font-bold">{copy.apartmentSelection}</legend>
						{floors.length === 0 && <p className="text-sm text-[#5b6961]">{copy.noApartments}</p>}
						<div className="space-y-4">
							{floors.map((floor) => (
								<fieldset key={floor} className="rounded-xl border border-[#dce5dd] p-3">
									<legend className="px-1 text-sm font-bold">{floor === 0 ? t.apartments.groundFloor : t.apartments.floor.replace("{number}", number.format(floor))}</legend>
									<div className="grid gap-2 sm:grid-cols-2">
										{details.apartments.filter((apartment) => apartment.floor_number === floor).map((apartment) => (
											<label key={apartment.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg bg-[#f7f8f4] px-3 py-2 text-sm">
												<input type="checkbox" value={apartment.id} checked={selectedApartments.includes(apartment.id)} onChange={(event) => {
													const checked = event.currentTarget.checked;
													setSelectedApartments((current) => checked ? [...current, apartment.id] : current.filter((id) => id !== apartment.id));
												}} className="size-5 shrink-0 accent-[#183d35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]" />
												<span>{t.apartments.apartment.replace("{number}", apartment.number)}</span>
											</label>
										))}
									</div>
								</fieldset>
							))}
						</div>
					</fieldset>
					{error && <p role="alert" className="mt-4 text-sm text-[#873d2d]">{error}</p>}
					<p role="status" className="sr-only">{isSubmitting ? copy.sendingRequest : ""}</p>
					<div className="mt-6 flex flex-wrap justify-end gap-3">
						<button type="button" onClick={closeDialog} disabled={isSubmitting} className="min-h-11 cursor-pointer rounded-xl border border-[#7b8c81] px-4 py-2 text-sm font-bold hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] disabled:cursor-wait">{t.createBuilding.cancel}</button>
						<button type="submit" disabled={isSubmitting} className="min-h-11 cursor-pointer rounded-xl bg-[#183d35] px-4 py-2 text-sm font-bold text-white hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] disabled:cursor-wait disabled:opacity-70">{isSubmitting ? copy.sendingRequest : copy.request}</button>
					</div>
				</form>
			)}
		</dialog>
	);
}
