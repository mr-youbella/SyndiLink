import { Building2, ChevronRight, House } from 'lucide-react';
import LanguageSwitcher from '../../ui/language-switcher';
import { muted, sections, type CreateBuildingTranslations, type SectionId } from './create-building-shared';

type CreateBuildingHeaderProps = {
	t: CreateBuildingTranslations;
	locale: string;
	active: SectionId;
	setActive: (section: SectionId) => void;
};

export default function CreateBuildingHeader({
	t,
	locale,
	active,
	setActive,
}: CreateBuildingHeaderProps) {
	return (
		<>
			<a
				href="#main-content"
				className="absolute start-4 top-0 z-50 -translate-y-full rounded-lg bg-[#183d35] px-4 py-3 text-white focus:translate-y-2"
			>
				{t.skipLink}
			</a>

			<header className="border-b border-[#dce5dd] bg-white">
				<div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
					<div
						dir="ltr"
						className="flex items-center gap-1 text-2xl font-extrabold tracking-tighter text-[#183d35]"
					>
						<span className="relative grid size-[42px] place-items-center">
							<Building2
								size={26}
								aria-hidden="true"
							/>

							<img
								src="/images/syndilink-logo.svg"
								width={42}
								height={42}
								alt=""
								className="absolute inset-0 bg-white"
								onError={(event) => {
									event.currentTarget.hidden =
										true;
								}}
							/>
						</span>

						<span>
							Syndi
							<span className="text-[#245f51]">
								Link
							</span>
						</span>
					</div>

					<LanguageSwitcher />
				</div>
			</header>

			<div>
				<p
					className={`flex flex-wrap items-center gap-2 font-semibold ${muted}`}
				>
					<House
						size={14}
						aria-hidden="true"
					/>

					{t.breadcrumb}

					<ChevronRight
						size={14}
						aria-hidden="true"
						className="rtl:rotate-180"
					/>

					<span className="text-[#183d35]">
						{t.breadcrumbCurrent}
					</span>
				</p>

				<div className="mt-6 flex items-start gap-4">
					<span className="hidden size-14 shrink-0 place-items-center rounded-2xl bg-[#183d35] text-white sm:grid">
						<Building2
							size={27}
							aria-hidden="true"
						/>
					</span>

					<div>
						<h1 className="text-3xl font-extrabold tracking-tight text-[#183d35] sm:text-4xl">
							{t.title}
						</h1>

						<p className={`mt-2 ${muted}`}>
							{t.intro}
						</p>
					</div>
				</div>

				<nav
					aria-label={t.navigationLabel}
					className="mt-7 flex flex-wrap gap-2"
				>
					{sections.map(
						({ id }, index) => (
							<a
								key={id}
								href={`#${id}`}
								aria-current={
									active === id
										? 'location'
										: undefined
								}
								onClick={() =>
									setActive(id)
								}
								className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm font-bold ${active === id
									? 'border-[#183d35] bg-[#183d35] text-white'
									: 'border-[#dce5dd] bg-white text-[#183d35] hover:bg-[#eaf0e8]'
									}`}
							>
								<span
									className={`grid size-6 place-items-center rounded-full text-xs ${active === id
										? 'bg-white/15'
										: 'bg-[#eaf0e8]'
										}`}
								>
									{new Intl.NumberFormat(
										locale,
										{
											minimumIntegerDigits: 2,
										},
									).format(index + 1)}
								</span>

								{t.sections[id].nav}
							</a>
						),
					)}
				</nav>
			</div>
		</>
	);
}