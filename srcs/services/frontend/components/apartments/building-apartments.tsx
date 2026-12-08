"use client";

import { BadgeCheck, Check, DoorClosed, DoorOpen, House, Layers3, Plus, Trash2, UserRound } from "lucide-react";
import { useState } from "react";
import { getApartmentStatus, type Apartment, type ApartmentStatus, type BuildingApartmentsData, } from "@/lib/apartments/building-apartments.mock";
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

export function BuildingApartments({ membership, data }: { membership: BuildingMembership; data: BuildingApartmentsData }) {
	const { lang, t } = useLanguage();
	const apartmentsText = t.apartments;
	const number = new Intl.NumberFormat(lang);
	const canManage = membership.role === "owner" || membership.role === "syndic";
	const [filter, setFilter] = useState<"all" | ApartmentStatus>("all");
	const [selectedApartmentId, setSelectedApartmentId] = useState<string | null>(null);
	const [floorDialogOpen, setFloorDialogOpen] = useState(false);
	const [deletingFloorId, setDeletingFloorId] = useState<string | null>(null);
	const [addingApartmentFloorId, setAddingApartmentFloorId] = useState<string | null>(null);
	const [buildingFloors, setBuildingFloors] = useState(data.floors);
	const [announcement, setAnnouncement] = useState({ id: 0, text: "" });
	const floors = [...buildingFloors].sort((first, second) => second.number - first.number);
	const apartments = floors.flatMap((floor) => floor.apartments);
	const addingApartmentFloor = floors.find((floor) => floor.id === addingApartmentFloorId);
	const deletingFloor = floors.find((floor) => floor.id === deletingFloorId);
	const registeredCount = apartments.filter((apartment) => getApartmentStatus(apartment) === "registered").length;
	const unregisteredCount = apartments.filter((apartment) => getApartmentStatus(apartment) === "unregistered").length;
	const vacantCount = apartments.filter((apartment) => !apartment.occupied).length;
	const hasOwnApartment = apartments.some((apartment) => apartment.ownerId === data.currentUserId);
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

	function saveApartment(updatedApartment: Apartment) {
		if (!canManage)
			return;

		setBuildingFloors((current) =>
			current.map((floor) => ({
				...floor,
				apartments: floor.apartments.map((apartment) => {
					if (apartment.id === updatedApartment.id)
						return updatedApartment;
					return apartment;
				}),
			})),
		);
		setSelectedApartmentId(null);
		setAnnouncement((current) => ({ id: current.id + 1, text: apartmentsText.updatedPreview }));
	}

	function addFloor(floorNumber: number) {
		if (!canManage)
			return;

		const floor = { id: `${membership.building.id}-floor-${floorNumber}`, number: floorNumber, apartments: [] };
		setBuildingFloors((current) => [...current, floor]);
		setFilter("all");
		setFloorDialogOpen(false);
		setAnnouncement((current) => ({
			id: current.id + 1,
			text: apartmentsText.floorAddedPreview.replace("{number}", number.format(floorNumber)),
		}));
	}

	function addApartment(apartment: Apartment) {
		if (!canManage || !addingApartmentFloor)
			return;

		setBuildingFloors((current) =>
			current.map((floor) => {
				if (floor.id === addingApartmentFloor.id)
					return { ...floor, apartments: [...floor.apartments, apartment] };
				return floor;
			}),
		);
		setFilter("all");
		setAddingApartmentFloorId(null);
		setAnnouncement((current) => ({
			id: current.id + 1,
			text: apartmentsText.apartmentAddedPreview.replace("{number}", apartment.number),
		}));
	}

	function deleteApartment() {
		if (!canManage || !selectedApartment)
			return;

		setBuildingFloors((current) =>
			current.map((floor) => ({
				...floor,
				apartments: floor.apartments.filter((apartment) => apartment.id !== selectedApartment.id),
			})),
		);
		setSelectedApartmentId(null);
		setAnnouncement((current) => ({
			id: current.id + 1,
			text: apartmentsText.apartmentDeletedPreview.replace("{number}", selectedApartment.number),
		}));
	}

	function deleteFloor() {
		if (!canManage || !deletingFloor || deletingFloor.apartments.length > 0)
			return;
		setBuildingFloors((current) => current.filter((floor) => floor.id !== deletingFloor.id));
		setDeletingFloorId(null);
		setAnnouncement((current) => ({
			id: current.id + 1,
			text: apartmentsText.floorDeletedPreview.replace("{number}", number.format(deletingFloor.number)),
		}));
	}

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
						onClick={() => setFloorDialogOpen(true)}
						className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#183d35] px-4 py-2 text-sm font-bold text-white hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
					>
						<Plus aria-hidden="true" className="size-4" />
						{apartmentsText.addFloor}
					</button>
				)}
			</div>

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
										{status === "all" ? apartmentsText.all : apartmentsText.statuses[status]}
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
										{apartmentsText.statuses[status]}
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
														onClick={() => setAddingApartmentFloorId(floor.id)}
														aria-label={apartmentsText.addApartmentToFloor.replace("{floor}", floorLabel)}
														className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#7b8c81] px-3 py-2 text-sm font-bold text-[#183d35] hover:bg-[#f7f8f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
													>
														<Plus aria-hidden="true" className="size-4 shrink-0" />
														{apartmentsText.addApartment}
													</button>
													<button
														type="button"
														onClick={() => setDeletingFloorId(floor.id)}
														disabled={floor.apartments.length > 0}
														aria-label={apartmentsText.deleteFloorLabel.replace("{floor}", floorLabel)}
														aria-describedby={floor.apartments.length > 0 ? `delete-floor-hint-${floor.id}` : undefined}
														className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#873d2d] px-3 py-2 text-sm font-bold text-[#873d2d] hover:bg-[#fff3ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#873d2d] disabled:cursor-not-allowed disabled:border-[#7b8c81] disabled:text-[#5b6961] disabled:hover:bg-white"
													>
														<Trash2 aria-hidden="true" className="size-4 shrink-0" />
														{apartmentsText.deleteFloor}
													</button>
												</div>
												{floor.apartments.length > 0 && (
													<p id={`delete-floor-hint-${floor.id}`} className="text-xs leading-relaxed text-[#5b6961]">
														{apartmentsText.floorNotEmpty}
													</p>
												)}
											</div>
										)}
										{visibleApartments.length > 0 ? (
											<ul className="grid min-w-0 grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
												{visibleApartments.map((apartment) => {
													const status = getApartmentStatus(apartment);
													const isOwnApartment = apartment.ownerId === data.currentUserId;
													const DoorIcon = apartment.occupied ? DoorClosed : DoorOpen;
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
																<span className="mt-1 text-xs font-semibold">{apartmentsText.statuses[status]}</span>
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

			{addingApartmentFloor && canManage && (
				<AddApartmentDialog
					floor={addingApartmentFloor}
					apartments={apartments}
					owners={data.owners}
					onClose={() => setAddingApartmentFloorId(null)}
					onAdd={addApartment}
				/>
			)}
			{deletingFloor && canManage && (
				<DeleteFloorDialog floor={deletingFloor} onClose={() => setDeletingFloorId(null)} onDelete={deleteFloor} />
			)}
			{floorDialogOpen && canManage && <FloorDialog floors={buildingFloors} onClose={() => setFloorDialogOpen(false)} onAdd={addFloor} />}
			{selectedApartment && selectedFloor && (
				<ApartmentDialog
					key={selectedApartment.id}
					apartment={selectedApartment}
					floor={selectedFloor}
					owners={data.owners}
					currentUserId={data.currentUserId}
					canManage={canManage}
					onClose={() => setSelectedApartmentId(null)}
					onSave={saveApartment}
					onDelete={deleteApartment}
				/>
			)}
			<p role="status" aria-atomic="true" className="sr-only">
				<span key={announcement.id}>{announcement.text}</span>
			</p>
		</section>
	);
}
