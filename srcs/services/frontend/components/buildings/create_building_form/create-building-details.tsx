import type { ChangeEvent, RefObject } from 'react';
import { ImagePlus } from 'lucide-react';
import { button, input, muted, Field, Section, type BindField, type CreateBuildingTranslations, type ImageError, type Role } from './create-building-shared';
import Image from 'next/image';

type CreateBuildingDetailsProps = {
	t: CreateBuildingTranslations;
	role: Role;
	photo: File | null;
	url: string;
	imageError: ImageError | null;
	fileRef: RefObject<HTMLInputElement | null>;
	bind: BindField;
	chooseCover: (
		event: ChangeEvent<HTMLInputElement>,
	) => void;
	setRole: (role: Role) => void;
	setPhoto: (photo: File | null) => void;
	setImageError: (
		error: ImageError | null,
	) => void;
	clearMessage: () => void;
};

export default function CreateBuildingDetails({
	t,
	role,
	photo,
	url,
	imageError,
	fileRef,
	bind,
	chooseCover,
	setRole,
	setPhoto,
	setImageError,
	clearMessage,
}: CreateBuildingDetailsProps) {
	return (
		<Section
			id="details"
			{...t.sections.details}
		>
			<div className="space-y-5">
				<Field
					label={t.name}
					optionalLabel={t.optional}
					required
					maxLength={120}
					autoComplete="organization"
					placeholder={t.namePlaceholder}
					{...bind('name')}
				/>

				<fieldset>
					<legend className="text-sm font-bold">
						{t.role}{' '}
						<span
							aria-hidden="true"
							className="text-[#873d2d]"
						>
							*
						</span>
					</legend>

					<div className="mt-2 grid gap-3 sm:grid-cols-2">
						{(['owner', 'syndic'] as const).map(
							(option) => (
								<label
									key={option}
									className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${role === option
										? 'border-[#245f51] bg-[#eef4ee]'
										: 'border-[#dce5dd]'
										}`}
								>
									<input
										type="radio"
										name="role"
										value={option}
										checked={
											role === option
										}
										required
										onChange={() => {
											setRole(option);
											clearMessage();
										}}
										className="mt-0.5 size-5 shrink-0 accent-[#183d35]"
									/>

									<span>
										<strong className="block text-sm text-[#183d35]">
											{t[option]}
										</strong>

										<span className={muted}>
											{option === 'owner'
												? t.ownerNote
												: t.syndicNote}
										</span>
									</span>
								</label>
							),
						)}
					</div>
				</fieldset>

				<label className="block text-sm font-bold">
					{t.description}

					<span
						className={`ms-1 font-medium ${muted}`}
					>
						{t.optional}
					</span>

					<textarea
						rows={3}
						maxLength={1500}
						dir="auto"
						placeholder={
							t.descriptionPlaceholder
						}
						className={input}
						{...bind('description')}
					/>
				</label>

				<div>
					<p className="text-sm font-bold">
						{t.cover}

						<span
							className={`ms-1 font-medium ${muted}`}
						>
							{t.optional}
						</span>
					</p>

					<input
						ref={fileRef}
						type="file"
						hidden
						accept="image/jpeg,image/png,image/webp"
						aria-label={t.chooseCoverLabel}
						onChange={chooseCover}
					/>

					<div className="mt-2 flex flex-col items-center gap-3 rounded-xl border border-dashed border-[#9caf9f] bg-[#f7f8f4] px-4 py-6 text-center">
						{photo && url ? (
							<Image
								src={url}
								alt={t.coverAlt}
								width={800}
								height={600}
								className="max-h-48 w-auto rounded-lg object-contain"
								onError={() => {
									setPhoto(null);
									setImageError(
										'imagePreviewError',
									);
								}}
							/>
						) : (
							<span className="grid size-11 place-items-center rounded-xl bg-[#eaf0e8] text-[#183d35]">
								<ImagePlus
									size={22}
									aria-hidden="true"
								/>
							</span>
						)}

						<div className="min-w-0">
							<p className="break-all text-sm font-bold">
								{photo ? (
									<bdi>{photo.name}</bdi>
								) : (
									t.coverIntro
								)}
							</p>

							<p className={muted}>
								{t.coverFormats}
							</p>
						</div>

						<div className="flex flex-wrap justify-center gap-2">
							<button
								type="button"
								className={button}
								onClick={() =>
									fileRef.current?.click()
								}
							>
								<ImagePlus
									size={16}
									aria-hidden="true"
								/>

								{photo
									? t.replaceImage
									: t.chooseImage}
							</button>

							{photo && (
								<button
									type="button"
									className={button}
									onClick={() => {
										setPhoto(null);
										setImageError(null);
									}}
								>
									{t.removeImage}
								</button>
							)}
						</div>

						{imageError && (
							<p
								role="alert"
								className="text-sm text-[#873d2d]"
							>
								{t[imageError]}
							</p>
						)}
					</div>
				</div>
			</div>
		</Section>
	);
}
