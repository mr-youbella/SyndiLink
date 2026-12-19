import { LocateFixed } from 'lucide-react';
import { button, cities, muted, Field, Section, type BindField, type CreateBuildingTranslations, type GpsStatus } from './create-building-shared';

type CreateBuildingLocationProps = {
	t: CreateBuildingTranslations;
	locale: string;
	gps: GpsStatus | null;
	locating: boolean;
	bind: BindField;
	locate: () => void;
};

export default function CreateBuildingLocation({
	t,
	locale,
	gps,
	locating,
	bind,
	locate,
}: CreateBuildingLocationProps) {
	return (
		<Section
			id="location"
			{...t.sections.location}
		>
			<div className="grid gap-5 sm:grid-cols-2">
				<Field
					label={t.city}
					optionalLabel={t.optional}
					required
					dir="auto"
					list="cities"
					autoComplete="address-level2"
					placeholder={t.cityPlaceholder}
					{...bind('city')}
				/>

				<datalist id="cities">
					{cities.map(
						([city, arabicCity]) => (
							<option
								key={city}
								value={
									locale === 'ar'
										? arabicCity
										: city
								}
							/>
						),
					)}
				</datalist>

				<Field
					label={t.neighborhood}
					optionalLabel={t.optional}
					required
					dir="auto"
					maxLength={120}
					autoComplete="address-level3"
					placeholder={
						t.neighborhoodPlaceholder
					}
					{...bind('neighborhood')}
				/>

				<div className="sm:col-span-2">
					<Field
						label={t.street}
						optionalLabel={t.optional}
						required
						dir="auto"
						maxLength={200}
						autoComplete="street-address"
						placeholder={t.streetPlaceholder}
						{...bind('street')}
					/>
				</div>

				<Field
					label={t.buildingNumber}
					optionalLabel={t.optional}
					dir="auto"
					maxLength={30}
					placeholder={
						t.buildingNumberPlaceholder
					}
					{...bind('number')}
				/>

				<Field
					label={t.postalCode}
					optionalLabel={t.optional}
					dir="auto"
					maxLength={20}
					autoComplete="postal-code"
					placeholder={t.postalCodePlaceholder}
					{...bind('postal')}
				/>

				<div className="rounded-xl border border-[#dce5dd] bg-[#f7f8f4] p-4 sm:col-span-2">
					<p className="text-sm font-bold">
						{t.gps}

						<span
							className={`ms-1 font-medium ${muted}`}
						>
							{t.optional}
						</span>
					</p>

					<p className={`mt-1 ${muted}`}>
						{t.gpsNote}
					</p>

					<button
						type="button"
						className={`mt-4 ${button}`}
						disabled={locating}
						onClick={locate}
					>
						<LocateFixed
							size={16}
							aria-hidden="true"
						/>

						{t.useMyLocation}
					</button>

					<p
						role="status"
						className={muted}
					>
						{gps ? t[gps] : ''}
					</p>

					<div className="mt-4 grid gap-4 sm:grid-cols-2">
						<Field
							label={t.latitude}
							optionalLabel={t.optional}
							type="number"
							dir="ltr"
							min={-90}
							max={90}
							step="any"
							placeholder="33.573110"
							{...bind('lat')}
						/>

						<Field
							label={t.longitude}
							optionalLabel={t.optional}
							type="number"
							dir="ltr"
							min={-180}
							max={180}
							step="any"
							placeholder="-7.589843"
							{...bind('lng')}
						/>
					</div>
				</div>
			</div>
		</Section>
	);
}
