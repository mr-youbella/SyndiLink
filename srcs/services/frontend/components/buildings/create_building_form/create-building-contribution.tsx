import { muted, interpolate, Field, Section, type BindField, type CreateBuildingTranslations } from './create-building-shared';

type CreateBuildingContributionProps = {
	t: CreateBuildingTranslations;
	total: string;
	hasFee: boolean;
	apartmentCount: string;
	bind: BindField;
};

export default function CreateBuildingContribution({
	t,
	total,
	hasFee,
	apartmentCount,
	bind,
}: CreateBuildingContributionProps) {
	return (
		<Section
			id="contribution"
			{...t.sections.contribution}
		>
			<div className="grid items-start gap-5 sm:grid-cols-2">
				<Field
					label={t.monthlyFee}
					optionalLabel={t.optional}
					type="number"
					min={0}
					step="0.01"
					placeholder={t.monthlyFeePlaceholder}
					suffix="MAD"
					required
					{...bind('fee')}
				/>

				<div className="rounded-xl border border-[#c2d3c5] bg-[#eef4ee] p-4">
					<p className="text-sm font-bold">
						{t.expectedCollection}
					</p>

					<output className="block text-2xl font-extrabold text-[#183d35]">
						<bdi>{total}</bdi>
					</output>

					<p className={muted}>
						{hasFee
							? interpolate(
								t.collectionCalculation,
								{
									apartments:
										apartmentCount,
								},
							)
							: t.collectionEmpty}
					</p>
				</div>
			</div>
		</Section>
	);
}
