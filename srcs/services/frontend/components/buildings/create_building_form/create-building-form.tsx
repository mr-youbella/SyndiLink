'use client';

import CreateBuildingDetails from './create-building-details';
import CreateBuildingLocation from './create-building-location';
import CreateBuildingStructure from './create-building-structure';
import CreateBuildingContribution from './create-building-contribution';
import CreateBuildingSidebar from './create-building-sidebar';
import CreateBuildingHeader from './create-building-header';
import CreateBuildingControls from './create-building-controls';
import useCreateBuildingForm from './use-create-building-form';
import { muted } from './create-building-shared';
import { Brand } from '@/components/ui/brand';
import LanguageSwitcher from '@/components/ui/language-switcher';

export default function CreateBuildingForm() {
	const form = useCreateBuildingForm();

	const {
		locale,
		t,
		direction,
		data,
		role,
		floors,
		active,
		photo,
		url,
		imageError,
		gps,
		locating,
		message,
		serverError,
		fileRef,
		dialog,
		numbers,
		count,
		apartmentCount,
		hasFee,
		total,
		address,
		setRole,
		setActive,
		setPhoto,
		setImageError,
		bind,
		formatCount,
		floorName,
		updateUnits,
		resize,
		chooseCover,
		locate,
		submit,
		submitting,
		removeFloor,
		addFloor,
		clearMessage,
		discard,
	} = form;

	return (
		<div
			lang={locale}
			dir={direction}
			className="text-start focus-visible]:outline-2 focus-visible]:outline-offset-2 focus-visible]:outline-[#245f51]"
		>

			<header className="sticky top-0 z-30 border-b border-[#dce5dd] bg-white">
				<div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
					<div
						className="flex items-center gap-1 text-2xl font-extrabold tracking-tighter text-[#183d35]"
					>
						<Brand />
					</div>

					<LanguageSwitcher />
				</div>
			</header>

			<main
				id="main-content"
				tabIndex={-1}
				className="mx-auto max-w-7xl px-4 pt-6 pb-12 sm:px-8 sm:pt-9"
			>
				<CreateBuildingHeader
					t={t}
					locale={locale}
					active={active}
					setActive={setActive}
				/>

				<div
					className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_350px]"
				>
					<form
						dir={direction}
						className="min-w-0 space-y-6 text-start"
						onSubmit={submit}
					>
						<CreateBuildingDetails
							t={t}
							role={role}
							photo={photo}
							url={url}
							imageError={imageError}
							fileRef={fileRef}
							bind={bind}
							chooseCover={chooseCover}
							setRole={setRole}
							setPhoto={setPhoto}
							setImageError={
								setImageError
							}
							clearMessage={
								clearMessage
							}
						/>

						<CreateBuildingLocation
							t={t}
							locale={locale}
							gps={gps}
							locating={locating}
							bind={bind}
							locate={locate}
						/>

						<CreateBuildingStructure
							t={t}
							floors={floors}
							numbers={numbers}
							apartmentCount={
								apartmentCount
							}
							formatCount={formatCount}
							floorName={floorName}
							updateUnits={updateUnits}
							resize={resize}
							removeFloor={removeFloor}
							addFloor={addFloor}
						/>

						<CreateBuildingContribution
							t={t}
							total={total}
							hasFee={hasFee}
							apartmentCount={
								apartmentCount
							}
							bind={bind}
						/>

						<CreateBuildingControls
							t={t}
							message={message}
							serverError={serverError}
							dialog={dialog}
							discard={discard}
							submitting={submitting}
						/>
					</form>

					<CreateBuildingSidebar
						t={t}
						direction={direction}
						data={data}
						role={role}
						floors={floors}
						numbers={numbers}
						count={count}
						total={total}
						address={address}
						floorName={floorName}
						formatCount={formatCount}
					/>
				</div>
			</main>

			<footer
				className={`border-t border-[#dce5dd] px-4 py-6 text-center ${muted}`}
			>
				{t.footer}
			</footer>
		</div>
	);
}