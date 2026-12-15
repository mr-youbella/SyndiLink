import { ClipboardList, DoorClosed, Layers, MapPin } from 'lucide-react';
import { muted, type BuildingData, type CreateBuildingTranslations, type Floor, type PluralForms, type Role } from './create-building-shared';

type CreateBuildingSidebarProps = {
	t: CreateBuildingTranslations;
	direction: 'ltr' | 'rtl';
	data: BuildingData;
	role: Role;
	floors: Floor[];
	numbers: Intl.NumberFormat;
	count: number;
	total: string;
	address: string;
	floorName: (index: number) => string;
	formatCount: (
		forms: PluralForms,
		value: number,
	) => string;
};

export default function CreateBuildingSidebar({
	t,
	direction,
	data,
	role,
	floors,
	numbers,
	count,
	total,
	address,
	floorName,
	formatCount,
}: CreateBuildingSidebarProps) {
	return (
		<aside
			dir={direction}
			aria-label={t.sidebarLabel}
			className="min-w-0 space-y-5 text-start lg:sticky lg:top-6"
		>
			<section className="overflow-hidden rounded-2xl border border-[#dce5dd] bg-white">
				<div className="bg-[#183d35] p-5 text-white sm:p-6">
					<div className="flex items-center justify-between gap-3">
						<h2 className="text-sm font-extrabold">
							{t.summary}
						</h2>

						<ClipboardList
							size={18}
							aria-hidden="true"
						/>
					</div>

					<p className="mt-4 wrap-anywhere text-xl font-extrabold">
						<bdi>
							{data.name.trim() ||
								t.newBuilding}
						</bdi>
					</p>

					<p className="mt-1 flex items-start gap-1.5 text-sm text-[#e1eee5]">
						<MapPin
							size={16}
							className="mt-0.5 shrink-0"
							aria-hidden="true"
						/>

						<bdi className="min-w-0 wrap-anywhere">
							{address ||
								t.missingLocation}
						</bdi>
					</p>
				</div>

				<div className="p-5 sm:p-6">
					<span className="rounded-full bg-[#eef4ee] px-3 py-1 text-xs font-bold text-[#183d35]">
						{t[role]}
					</span>

					<dl className="mt-4 grid grid-cols-2 gap-3">
						<div>
							<dt className={muted}>
								{t.totalFloors}
							</dt>

							<dd className="text-lg font-extrabold">
								{numbers.format(
									floors.length,
								)}
							</dd>
						</div>

						<div className="border-s border-[#dce5dd] ps-5">
							<dt className={muted}>
								{t.apartments}
							</dt>

							<dd className="text-lg font-extrabold">
								{numbers.format(count)}
							</dd>
						</div>

						<div className="col-span-2 mt-2 border-t border-[#dce5dd] pt-4">
							<dt className={muted}>
								{t.monthlyCollection}
							</dt>

							<dd className="wrap-anywhere text-xl font-extrabold text-[#183d35]">
								<bdi>{total}</bdi>
							</dd>
						</div>
					</dl>
				</div>
			</section>

			<section className="w-full rounded-[20px] border border-[#dce5dd] bg-white p-5 text-[#203a33] sm:p-7">
				<h2 className="text-lg font-extrabold">
					{t.previewTitle}
				</h2>

				<p className={`mt-3 ${muted}`}>
					{t.previewIntro}
				</p>

				<div className="mt-6 space-y-3">
					{floors.map((floor, index) => (
						<div
							key={floor.id}
							className="overflow-hidden rounded-2xl border border-[#dce5dd]"
						>
							<div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 bg-[#f7f8f4] px-4 py-2.5">
								<h3 className="flex items-center gap-2 text-sm font-bold">
									<Layers
										aria-hidden="true"
										className="size-4 shrink-0"
									/>

									{floorName(index)}
								</h3>

								<span className={muted}>
									{formatCount(
										t.shortApartmentCount,
										floor.units.length,
									)}
								</span>
							</div>

							{floor.units.length > 0 && (
								<ul className="flex flex-wrap gap-2.5 p-3">
									{floor.units.map(
										(
											unit,
											unitIndex,
										) => (
											<li
												key={`${floor.id}-${unitIndex}`}
												className="flex min-h-[62px] w-[82px] max-w-full flex-col items-center justify-center gap-2 rounded-xl border border-[#c1d0c2] bg-[#edf2ec] px-2 py-3 text-center text-[#315b50]"
											>
												<DoorClosed
													aria-hidden="true"
													className="size-5 shrink-0"
												/>

												<bdi className="max-w-full wrap-anywhere text-sm font-bold tabular-nums">
													{unit ||
														'—'}
												</bdi>
											</li>
										),
									)}
								</ul>
							)}
						</div>
					))}
				</div>
			</section>
		</aside>
	);
}
