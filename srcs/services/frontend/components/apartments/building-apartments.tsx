"use client";

import { BadgeCheck, Check, DoorClosed, DoorOpen, House, Layers3, Pencil, Plus, Trash2, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { developmentUserId } from "@/lib/buildings/buildings";
import { getApartmentStatus, type Apartment, type ApartmentStatus, type BuildingApartmentsData, type Floor } from "@/lib/apartments/building-apartments";
import { useLanguage } from "@/lib/langs/language-provider";
import type { BuildingMembership } from "@/lib/workspace/mock-memberships";
import { ApartmentDialog } from "./apartment-dialog";
import { AddApartmentDialog } from "./add-apartment-dialog";
import { FloorDialog } from "./floor-dialog";
import { DeleteFloorDialog } from "./delete-floor-dialog";

const apartmentStatuses: ApartmentStatus[] = ["registered", "unregistered", "vacant"];
const apartmentStatusStyles = {
	registered: "border-[#6c8e75] bg-[#e8f3e9] text-[#183d35]",
	unregistered: "border-[#a17b22] bg-[#fff6cc] text-[#705312]",
	vacant: "border-dashed border-[#89918d] bg-[#edf0ee] text-[#46524b]",
};
const statusIcons = { registered: BadgeCheck, unregistered: UserRound, vacant: DoorOpen };
const apartmentFilters = ["all", ...apartmentStatuses] as const;

async function loadApartments(buildingId: string, signal?: AbortSignal): Promise<BuildingApartmentsData> {
	const origin = process.env.NEXT_PUBLIC_BUILDINGS_WS_ORIGIN || "";
	const options = { headers: { "x-user-id": developmentUserId }, cache: "no-store" as const, signal };
	const [buildingResponse, membersResponse] = await Promise.all([
		fetch(`${origin}/api/buildings/${buildingId}`, options),
		fetch(`${origin}/api/buildings/${buildingId}/members`, options),
	]);

	if (!buildingResponse.ok || !membersResponse.ok)
		throw new Error("Apartments could not be loaded.");

	const buildingResult: { success: boolean; data: { apartments: { id: string; number: string; floor_number: number; external_name: string | null }[] } } = await buildingResponse.json();
	const membersResult: {
		success: boolean;
		data: { user_id: string; name: string; username: string; avatar_url: string | null; apartments: { id: string }[] }[];
	} = await membersResponse.json();

	if (!buildingResult.success || !membersResult.success)
		throw new Error("Apartments could not be loaded.");

	const rows = buildingResult.data.apartments;
	const floorNumbers = [...new Set(rows.map((apartment) => apartment.floor_number))];
	const loadedFloors = floorNumbers.map((floorNumber) => ({
		id: `${buildingId}-floor-${floorNumber}`,
		number: floorNumber,
		apartments: rows.filter((apartment) => apartment.floor_number === floorNumber).map((apartment) => {
			const members = membersResult.data.filter((member) => member.apartments.some((assigned) => assigned.id === apartment.id)).map((member) => ({
				id: member.user_id,
				name: member.name === "Unknown member" && !member.username ? "" : member.name,
				photo: member.avatar_url ?? undefined,
			}));

			return { id: apartment.id, number: apartment.number, members, externalName: apartment.external_name };
		}),
	}));
	return { currentUserId: developmentUserId, floors: loadedFloors, availableMembers: membersResult.data.map((member) => ({ id: member.user_id, name: member.name === "Unknown member" && !member.username ? "" : member.name, photo: member.avatar_url ?? undefined })) };
}

export function BuildingApartments({ membership }: { membership: BuildingMembership }) {
	const { lang, t } = useLanguage();
	const apartmentsText = t.apartments;
	const number = new Intl.NumberFormat(lang);
	const canManage = membership.role === "owner" || membership.role === "syndic";
	const [filter, setFilter] = useState<"all" | ApartmentStatus>("all");
	const [selectedApartmentId, setSelectedApartmentId] = useState<string | null>(null);
	const [data, setData] = useState<BuildingApartmentsData>({ currentUserId: developmentUserId, floors: [], availableMembers: [] });
	const [isLoading, setIsLoading] = useState(true);
	const [hasError, setHasError] = useState(false);
	const [isAddingFloor, setIsAddingFloor] = useState(false);
	const [editingFloor, setEditingFloor] = useState<Floor | null>(null);
	const [addingApartmentFloor, setAddingApartmentFloor] = useState<Floor | null>(null);
	const [deletingFloor, setDeletingFloor] = useState<Floor | null>(null);
	const [announcement, setAnnouncement] = useState("");
	const floors = [...data.floors].sort((first, second) => second.number - first.number);
	const apartments = floors.flatMap((floor) => floor.apartments);
	const statusLabels = apartmentsText.statuses;
	const registeredCount = apartments.filter((apartment) => getApartmentStatus(apartment) === "registered").length;
	const unregisteredCount = apartments.filter((apartment) => getApartmentStatus(apartment) === "unregistered").length;
	const vacantCount = apartments.filter((apartment) => getApartmentStatus(apartment) === "vacant").length;
	const hasOwnApartment = apartments.some((apartment) => apartment.members?.some((member) => member.id === data.currentUserId));
	const selectedFloor = floors.find((floor) => floor.apartments.some((apartment) => apartment.id === selectedApartmentId));
	const selectedApartment = selectedFloor?.apartments.find((apartment) => apartment.id === selectedApartmentId);
	const statistics = [
		{ label: apartmentsText.totalFloors, value: floors.length, icon: Layers3 },
		{ label: apartmentsText.totalApartments, value: apartments.length, icon: House },
		{ label: apartmentsText.statuses.registered, value: registeredCount, icon: BadgeCheck },
		{ label: apartmentsText.statuses.unregistered, value: unregisteredCount, icon: UserRound },
		{ label: apartmentsText.statuses.vacant, value: vacantCount, icon: DoorOpen },
	];

	function matchesFilter(apartment: Apartment) {
		if (filter === "all")
			return true;
		return getApartmentStatus(apartment) === filter;
	}

	const visibleCount = apartments.filter(matchesFilter).length;

	useEffect(() => {
		const controller = new AbortController();
		loadApartments(membership.building.uuid, controller.signal)
			.then(setData)
			.catch(() => {
				if (!controller.signal.aborted)
					setHasError(true);
			})
			.finally(() => {
				if (!controller.signal.aborted)
					setIsLoading(false);
			});
		return () => controller.abort();
	}, [membership.building.uuid]);

	async function changeApartments(path: string, method: string, body?: object) {
		if (!canManage)
			throw new Error(apartmentsText.permissionError);

		setAnnouncement("");
		const origin = process.env.NEXT_PUBLIC_BUILDINGS_WS_ORIGIN || "";
		const headers: Record<string, string> = { "x-user-id": developmentUserId };
		if (body)
			headers["Content-Type"] = "application/json";

		const response = await fetch(`${origin}/api/buildings/${membership.building.uuid}/${path}`, {
			method,
			headers,
			body: body ? JSON.stringify(body) : undefined,
		}).catch(() => {
			throw new Error(apartmentsText.saveError);
		});
		const result: { success: boolean; code?: string } = await response.json().catch(() => {
			throw new Error(apartmentsText.saveError);
		});
		if (!response.ok || !result.success) {
			if (result.code === "APARTMENT_DUPLICATE")
				throw new Error(apartmentsText.apartmentExists);
			if (result.code === "APARTMENT_ASSIGNED")
				throw new Error(apartmentsText.assignedDeleteError);
			if (result.code === "INVALID_MEMBERS")
				throw new Error(apartmentsText.selectMembers);
			if (result.code === "ASSIGNMENT_CONFLICT")
				throw new Error(apartmentsText.assignmentConflict);
			if (result.code === "FLOOR_EXISTS")
				throw new Error(apartmentsText.floorExists);
			if (response.status === 401 || response.status === 403)
				throw new Error(apartmentsText.permissionError);
			throw new Error(apartmentsText.saveError);
		}

		try {
			setData(await loadApartments(membership.building.uuid));
			setAnnouncement(apartmentsText.changesSaved);
		} catch {
			setHasError(true);
		}
	}

	if (isLoading)
		return (
			<p role="status" className="mx-auto max-w-7xl rounded-2xl border border-[#dce5dd] bg-white p-6 text-sm text-[#5b6961]">
				{apartmentsText.loading}
			</p>
		);

	if (hasError)
		return (
			<div className="mx-auto max-w-7xl rounded-2xl border border-[#dce5dd] bg-white p-6">
				<p role="alert" className="text-sm text-[#5b6961]">
					{apartmentsText.loadError}
				</p>
				<button
					type="button"
					onClick={() => window.location.reload()}
					className="mt-4 min-h-11 cursor-pointer rounded-xl border border-[#7b8c81] px-4 py-2 text-sm font-bold text-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
				>
					{t.calendar.retry}
				</button>
			</div>
		);

	return (
		<section aria-labelledby="apartments-title" className="mx-auto min-w-0 max-w-7xl space-y-6">
			<div className="flex flex-wrap items-start justify-between gap-4">
				<div>
					<h2
						id="apartments-title"
						tabIndex={-1}
						className="rounded text-2xl font-extrabold leading-snug text-[#183d35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] sm:text-3xl"
					>
						{apartmentsText.title}
					</h2>
					<p className="mt-2 text-sm leading-relaxed text-[#5b6961]">{apartmentsText.intro}</p>
				</div>
				{canManage && (
					<button
						type="button"
						onClick={() => setIsAddingFloor(true)}
						className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#183d35] px-4 py-2 text-sm font-bold text-white hover:bg-[#245f51] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
					>
						<Plus aria-hidden="true" className="size-4" />
						{apartmentsText.addFloor}
					</button>
				)}
			</div>

			<p role="status" className="text-sm text-[#245f51]">
				{announcement}
			</p>

			<dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
				{statistics.map(({ label, value, icon: Icon }) => (
					<div key={label} className="min-w-0 rounded-2xl border border-[#dce5dd] bg-white p-4 sm:p-5">
						<dt className="flex items-start justify-between gap-2 text-xs font-semibold leading-relaxed text-[#5b6961] sm:text-sm">
							<span className="min-w-0 wrap-anywhere">{label}</span>
							<Icon aria-hidden="true" className="size-5 shrink-0 text-[#245f51]" />
						</dt>
						<dd className="mt-3 text-2xl font-extrabold text-[#183d35] sm:text-3xl">{number.format(value)}</dd>
					</div>
				))}
			</dl>

			<div className="overflow-hidden rounded-2xl border border-[#dce5dd] bg-white">
				<div className="border-b border-[#dce5dd] p-4 sm:p-5">
					<div className="flex flex-wrap items-start justify-between gap-4">
						<div>
							<h3 className="font-extrabold text-[#183d35]">{apartmentsText.buildingMap}</h3>
							<p className="mt-1 text-xs leading-relaxed text-[#5b6961]">{apartmentsText.mapHint}</p>
						</div>
						<fieldset>
							<legend className="sr-only">{apartmentsText.filterLabel}</legend>
							<div className="flex flex-wrap gap-2">
								{apartmentFilters.map((status) => (
									<button
										key={status}
										type="button"
										onClick={() => setFilter(status)}
										aria-pressed={filter === status}
										className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] ${filter === status ? "border-[#183d35] bg-[#183d35] text-white" : "border-[#7b8c81] bg-white text-[#5b6961] hover:bg-[#f7f8f4]"}`}
									>
										{filter === status && <Check aria-hidden="true" className="size-4" />}
										{status === "all" ? apartmentsText.all : statusLabels[status]}
									</button>
								))}
							</div>
						</fieldset>
					</div>
					<div className="mt-4 flex flex-wrap items-center justify-between gap-3">
						<ul aria-label={apartmentsText.legend} className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#5b6961]">
							{apartmentStatuses.map((status) => {
								const StatusIcon = statusIcons[status];
								return (
									<li key={status} className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 ${apartmentStatusStyles[status]}`}>
										<StatusIcon aria-hidden="true" className="size-4" />
										{statusLabels[status]}
									</li>
								);
							})}
							{hasOwnApartment && (
								<li className="flex items-center gap-1.5">
									<House aria-hidden="true" className="size-4 text-[#245f51]" />
									{apartmentsText.yourApartment}
								</li>
							)}
						</ul>
						<p role="status" aria-atomic="true" className="text-xs font-semibold text-[#5b6961]">
							{apartmentsText.results.replace("{count}", number.format(visibleCount))}
						</p>
					</div>
				</div>

				{floors.length === 0 && (
					<div className="px-5 py-14 text-center">
						<Layers3 aria-hidden="true" className="mx-auto mb-4 size-8 text-[#5b6961]" />
						<h4 className="font-bold text-[#183d35]">{apartmentsText.noFloors}</h4>
						<p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#5b6961]">{apartmentsText.setupHint}</p>
					</div>
				)}
				{floors.length > 0 && visibleCount === 0 && filter !== "all" && (
					<div className="px-5 py-14 text-center">
						<DoorOpen aria-hidden="true" className="mx-auto mb-4 size-8 text-[#5b6961]" />
						<h4 className="font-bold text-[#183d35]">{apartmentsText.noMatches}</h4>
						<p className="mt-2 text-sm text-[#5b6961]">{apartmentsText.filterHint}</p>
						<button
							type="button"
							onClick={() => setFilter("all")}
							className="mt-5 min-h-11 cursor-pointer rounded-xl border border-[#7b8c81] px-4 py-2 text-sm font-bold text-[#183d35] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
						>
							{apartmentsText.showAll}
						</button>
					</div>
				)}
				{floors.length > 0 && (visibleCount > 0 || filter === "all") && (
					<div className="divide-y divide-[#dce5dd]">
						{floors.map((floor) => {
							const floorLabel = floor.number === 0 ? apartmentsText.groundFloor : apartmentsText.floor.replace("{number}", number.format(floor.number));
							const visibleApartments = floor.apartments.filter(matchesFilter);
							return (
								<section key={floor.id} aria-labelledby={`floor-${floor.id}`} className="min-w-0 sm:grid sm:grid-cols-[7rem_minmax(0,1fr)]">
									<div className="flex items-center gap-2 border-b border-[#dce5dd] bg-[#f7f8f4] px-4 py-3 sm:flex-col sm:justify-center sm:border-e sm:border-b-0 sm:px-3 sm:py-6">
										<Layers3 aria-hidden="true" className="size-4 shrink-0 text-[#5b6961]" />
										<h4 id={`floor-${floor.id}`} className="text-sm font-bold text-[#183d35] sm:text-center">
											{floorLabel}
										</h4>
									</div>
									<div className="min-w-0 p-4 sm:p-5">
										{canManage && (
											<div className="mb-3 space-y-2">
												<div className="flex flex-wrap justify-end gap-2">
													<button
														type="button"
														onClick={() => setEditingFloor(floor)}
														aria-label={apartmentsText.editFloor + ": " + floorLabel}
														className="flex min-h-11 items-center gap-2 rounded-xl border border-[#7b8c81] px-3 py-2 text-sm font-bold text-[#183d35] focus-visible:outline-2 focus-visible:outline-[#245f51]"
													>
														<Pencil aria-hidden="true" className="size-4" />
														{apartmentsText.editFloor}
													</button>
													<button
														type="button"
														onClick={() => setAddingApartmentFloor(floor)}
														aria-label={apartmentsText.addApartmentToFloor.replace("{floor}", floorLabel)}
														className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#7b8c81] px-3 py-2 text-sm font-bold text-[#183d35] hover:bg-[#f7f8f4] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
													>
														<Plus aria-hidden="true" className="size-4 shrink-0" />
														{apartmentsText.addApartment}
													</button>
													<button
														type="button"
														onClick={() => setDeletingFloor(floor)}
														aria-label={apartmentsText.deleteFloorLabel.replace("{floor}", floorLabel)}
														className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#873d2d] px-3 py-2 text-sm font-bold text-[#873d2d] hover:bg-[#fff3ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#873d2d] disabled:cursor-not-allowed disabled:border-[#7b8c81] disabled:text-[#5b6961] disabled:hover:bg-white"
													>
														<Trash2 aria-hidden="true" className="size-4 shrink-0" />
														{apartmentsText.deleteFloor}
													</button>
												</div>
											</div>
										)}
										{visibleApartments.length > 0 ? (
											<ul className="grid min-w-0 grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
												{visibleApartments.map((apartment) => {
													const status = getApartmentStatus(apartment);
													const isOwnApartment = apartment.members?.some((member) => member.id === data.currentUserId);
													const DoorIcon = status !== "vacant" ? DoorClosed : DoorOpen;
													return (
														<li key={apartment.id} className="min-w-0">
															<button
																type="button"
																onClick={() => setSelectedApartmentId(apartment.id)}
																className={`flex h-full min-h-29 w-full cursor-pointer flex-col items-start rounded-xl border p-3 text-start hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51] ${apartmentStatusStyles[status]}`}
															>
																<span className="flex w-full items-center justify-between gap-2">
																	<DoorIcon aria-hidden="true" className="size-5 shrink-0" />
																	{isOwnApartment && <House aria-hidden="true" className="size-4 shrink-0 text-[#245f51]" />}
																</span>
																<span className="mt-3 text-base font-extrabold tracking-wide wrap-anywhere">
																	<span className="sr-only">{apartmentsText.apartmentLabel} </span>
																	<bdi>{apartment.number}</bdi>
																</span>
																<span className="mt-1 text-xs font-semibold">{statusLabels[status]}</span>
																{apartment.externalName && <span className="mt-2 text-xs leading-relaxed wrap-anywhere"><bdi>{apartment.externalName}</bdi></span>}
																{apartment.members && apartment.members.length > 0 && (
																	<span className="mt-2 text-xs leading-relaxed wrap-anywhere">
																		<bdi>
																			{apartment.members.map((member) => member.name || apartmentsText.memberUnknown).join(lang === "ar" ? "، " : ", ")}
																		</bdi>
																	</span>
																)}
																{isOwnApartment && (
																	<span className="mt-2 text-xs font-bold underline underline-offset-2">
																		{apartmentsText.yourApartment}
																	</span>
																)}
															</button>
														</li>
													);
												})}
											</ul>
										) : (
											<p className="py-3 text-sm leading-relaxed text-[#5b6961]">
												{floor.apartments.length === 0 ? apartmentsText.noApartmentsOnFloor : apartmentsText.noMatchesOnFloor}
											</p>
										)}
									</div>
								</section>
							);
						})}
					</div>
				)}
			</div>

			{selectedApartment && selectedFloor && (
				<ApartmentDialog
					key={selectedApartment.id}
					apartment={selectedApartment}
					availableMembers={data.availableMembers}
					floor={selectedFloor}
					currentUserId={data.currentUserId}
					canManage={canManage}
					onClose={() => setSelectedApartmentId(null)}
					onSave={async (number, floorNumber, assignment) => {
						await changeApartments(`apartments/${selectedApartment.id}`, "PATCH", { number, floor_number: floorNumber, ...assignment });
						setSelectedApartmentId(null);
					}}
					onDelete={async () => {
						await changeApartments(`apartments/${selectedApartment.id}`, "DELETE");
						setSelectedApartmentId(null);
					}}
				/>
			)}
			{canManage && (isAddingFloor || editingFloor) && (
				<FloorDialog
					floors={floors}
					floor={editingFloor ?? undefined}
					onClose={() => {
						setIsAddingFloor(false);
						setEditingFloor(null);
					}}
					onSave={async (floorNumber, numbers) => {
						await changeApartments(
							editingFloor ? `floors/${editingFloor.number}` : "floors",
							editingFloor ? "PATCH" : "POST",
							editingFloor ? { floor_number: floorNumber } : { floor_number: floorNumber, apartments: numbers },
						);
						setIsAddingFloor(false);
						setEditingFloor(null);
					}}
				/>
			)}
			{canManage && addingApartmentFloor && (
				<AddApartmentDialog
					floor={addingApartmentFloor}
					apartments={apartments}
					availableMembers={data.availableMembers}
					onClose={() => setAddingApartmentFloor(null)}
					onAdd={async (number, assignment) => {
						await changeApartments("apartments", "POST", { number, floor_number: addingApartmentFloor.number, ...assignment });
						setAddingApartmentFloor(null);
					}}
				/>
			)}
			{canManage && deletingFloor && (
				<DeleteFloorDialog
					floor={deletingFloor}
					onClose={() => setDeletingFloor(null)}
					onDelete={async () => {
						await changeApartments(`floors/${deletingFloor.number}`, "DELETE");
						setDeletingFloor(null);
					}}
				/>
			)}
		</section>
	);
}
