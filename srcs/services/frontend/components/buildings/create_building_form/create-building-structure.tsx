import { DoorOpen, Plus, Trash2 } from 'lucide-react';
import { button, muted, interpolate, Section, type CreateBuildingTranslations, type Floor, type PluralForms } from './create-building-shared';

type CreateBuildingStructureProps = {
	t: CreateBuildingTranslations;
	floors: Floor[];
	numbers: Intl.NumberFormat;
	apartmentCount: string;
	formatCount: (
		forms: PluralForms,
		value: number,
	) => string;
	floorName: (index: number) => string;
	updateUnits: (
		id: number,
		units: string[],
	) => void;
	resize: (
		index: number,
		units: string[],
		size: number,
	) => string[];
	removeFloor: (id: number) => void;
	addFloor: () => void;
};

export default function CreateBuildingStructure({
	t,
	floors,
	numbers,
	apartmentCount,
	formatCount,
	floorName,
	updateUnits,
	resize,
	removeFloor,
	addFloor,
}: CreateBuildingStructureProps) {
	return (
		<Section
			id="structure"
			{...t.sections.structure}
			requiredLabel={t.required}
		>
			<div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f7f8f4] px-4 py-3 text-sm">
				<strong>
					{interpolate(t.structureCounts, {
						floors: formatCount(
							t.floorCount,
							floors.length,
						),
						apartments: apartmentCount,
					})}
				</strong>

				<span className={muted}>
					{t.groundFloorIncluded}
				</span>
			</div>

			<div className="mt-5 space-y-5">
				{floors.map((floor, index) => {
					const name = floorName(index);

					return (
						<fieldset
							key={floor.id}
							aria-labelledby={`floor-${floor.id}-title`}
							className="min-w-0 rounded-xl border border-[#dce5dd] p-4"
						>
							<div className="flex flex-wrap items-start justify-between gap-3">
								<div>
									<h3
										id={`floor-${floor.id}-title`}
										className="mb-3 font-extrabold text-[#183d35]"
									>
										{name}
									</h3>

									<label className="text-sm font-bold">
										{t.apartmentCountLabel}

										<select
											aria-label={interpolate(
												t.apartmentCountForFloor,
												{
													floor: name,
												},
											)}
											className="mt-2 block min-h-11 w-28 rounded-lg border border-[#7b8c81] bg-white px-3 text-sm"
											value={
												floor.units
													.length
											}
											onChange={(
												event,
											) =>
												updateUnits(
													floor.id,
													resize(
														index,
														floor.units,
														Number(
															event
																.currentTarget
																.value,
														),
													),
												)
											}
										>
											{Array.from(
												{
													length: 31,
												},
												(_, number) => (
													<option
														key={
															number
														}
														value={
															number
														}
													>
														{numbers.format(
															number,
														)}
													</option>
												),
											)}
										</select>
									</label>
								</div>

								{index > 0 && (
									<button
										type="button"
										className={button}
										onClick={() =>
											removeFloor(
												floor.id,
											)
										}
									>
										<Trash2
											size={16}
											aria-hidden="true"
										/>

										{t.removeFloor}
									</button>
								)}
							</div>

							{floor.units.length > 0 && (
								<div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
									{floor.units.map(
										(
											unit,
											unitIndex,
										) => (
											<div
												key={
													unitIndex
												}
												className="flex min-w-0 items-center gap-1"
											>
												<label className="relative min-w-0 flex-1">
													<span className="sr-only">
														{interpolate(
															t.apartmentLabel,
															{
																number:
																	numbers.format(
																		unitIndex +
																		1,
																	),
																floor:
																	name,
															},
														)}
													</span>

													<DoorOpen
														size={
															16
														}
														aria-hidden="true"
														className="pointer-events-none absolute inset-s-3 top-3.5 text-[#5b6961]"
													/>

													<input
														required
														maxLength={
															20
														}
														value={
															unit
														}
														className="min-h-11 w-full rounded-lg border border-[#7b8c81] py-2 pe-2 ps-9 text-sm font-semibold"
														onChange={(
															event,
														) => {
															const value =
																event
																	.currentTarget
																	.value;

															updateUnits(
																floor.id,
																floor.units.map(
																	(
																		item,
																		itemIndex,
																	) =>
																		itemIndex ===
																			unitIndex
																			? value
																			: item,
																),
															);
														}}
													/>
												</label>

												<button
													type="button"
													aria-label={interpolate(
														t.removeApartment,
														{
															unit:
																unit ||
																numbers.format(
																	unitIndex +
																	1,
																),
															floor:
																name,
														},
													)}
													className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-[#873d2d] hover:bg-[#fff3ef]"
													onClick={() =>
														updateUnits(
															floor.id,
															floor.units.filter(
																(
																	_,
																	itemIndex,
																) =>
																	itemIndex !==
																	unitIndex,
															),
														)
													}
												>
													<Trash2
														size={
															16
														}
														aria-hidden="true"
													/>
												</button>
											</div>
										),
									)}
								</div>
							)}
						</fieldset>
					);
				})}
			</div>

			<button
				type="button"
				className={`mt-5 w-full border-dashed ${button}`}
				disabled={floors.length >= 20}
				onClick={addFloor}
			>
				<Plus
					size={18}
					aria-hidden="true"
				/>

				{t.addFloor}
			</button>

			<p className={`mt-3 ${muted}`}>
				{t.structureNote}
			</p>
		</Section>
	);
}
