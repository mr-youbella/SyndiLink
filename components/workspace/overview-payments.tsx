import { ArrowRight, CheckCircle2, CreditCard } from "lucide-react";
import Link from "next/link";
import { messages, type Lang } from "@/lib/langs/messages";
import type { BuildingOverviewData } from "@/lib/workspace/mock-overview";

export function OverviewPayments({ data, lang, buildingId }: { data: BuildingOverviewData; lang: Lang; buildingId: string }) {
	const { overview } = messages[lang];
	const { payments, ownPayment } = data;
	const money = new Intl.NumberFormat(lang, { style: "currency", currency: "MAD", currencyDisplay: "code", maximumFractionDigits: 0 });
	const number = new Intl.NumberFormat(lang);
	const month = new Intl.DateTimeFormat(lang, { month: "long", year: "numeric", timeZone: "Africa/Casablanca" }).format(new Date(data.asOf));
	const percentage = payments ? new Intl.NumberFormat(lang, { style: "percent", maximumFractionDigits: 1 }).format(payments.percentage / 100) : "";
	const progress = payments ? Math.min(100, Math.max(0, payments.percentage)) : 0;
	const ownBalance = ownPayment ? Math.max(0, ownPayment.amountDue - ownPayment.amountPaid) : 0;

	return (
		<section aria-labelledby="overview-payments-title" className="flex min-w-0 flex-col rounded-2xl border border-[#dce5dd] bg-white p-5 sm:p-6">
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div>
					<h3 id="overview-payments-title" className="font-extrabold text-[#183d35]">{payments ? overview.monthlyPayments : overview.ownPayments}</h3>
					<p className="mt-1 text-sm text-[#5b6961]"><time dateTime={data.asOf}>{month}</time></p>
				</div>
				<CreditCard aria-hidden="true" className="size-5 shrink-0 text-[#245f51]" />
			</div>

			{payments ? (
				<>
					<dl className="mt-6 grid grid-cols-2 gap-4">
						<div>
							<dt className="text-sm text-[#5b6961]">{overview.collected}</dt>
							<dd className="mt-2 text-2xl font-extrabold text-[#183d35]"><bdi>{money.format(payments.collected)}</bdi></dd>
						</div>
						<div>
							<dt className="text-sm text-[#5b6961]">{overview.expected}</dt>
							<dd className="mt-2 text-lg font-bold text-[#5b6961]"><bdi>{money.format(payments.expected)}</bdi></dd>
						</div>
					</dl>
					<div className="mt-6">
						<div className="mb-2 flex items-center justify-between gap-3 text-sm">
							<span className="text-[#5b6961]">{overview.collectionProgress}</span>
							<span className="font-extrabold text-[#183d35]">{percentage}</span>
						</div>
						<div role="progressbar" aria-label={overview.collectionProgress} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 10) / 10} aria-valuetext={percentage} className="h-2.5 overflow-hidden rounded-full bg-[#dce5dd]">
							<div style={{ width: `${progress}%` }} className="h-full rounded-full bg-[#245f51]" />
						</div>
					</div>
					<dl className="mt-6 grid grid-cols-2 gap-3">
						<div className="rounded-xl bg-[#f7f8f4] p-3">
							<dt className="text-xs leading-relaxed text-[#5b6961]">{overview.paidApartments}</dt>
							<dd className="mt-1 text-xl font-extrabold text-[#183d35]">{number.format(payments.paidApartments)}</dd>
						</div>
						<div className="rounded-xl bg-[#f7f8f4] p-3">
							<dt className="text-xs leading-relaxed text-[#5b6961]">{overview.unpaidApartments}</dt>
							<dd className="mt-1 text-xl font-extrabold text-[#183d35]">{number.format(payments.unpaidApartments)}</dd>
						</div>
					</dl>
					<p className="mt-4 text-xs leading-relaxed text-[#5b6961]">{payments.expected === 0 ? overview.noPaymentsExpected : overview.fullPaymentHint}</p>
				</>
			) : ownPayment ? (
				<>
					<div className="mt-6 flex flex-wrap items-center justify-between gap-3">
						<p className="font-bold text-[#183d35]"><bdi>{overview.apartment.replace("{number}", ownPayment.id)}</bdi></p>
						<span className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${ownBalance === 0 ? "bg-[#dce5dd] text-[#183d35]" : "bg-[#f7f8f4] text-[#5b6961]"}`}>
							{ownBalance === 0 && <CheckCircle2 aria-hidden="true" className="size-4" />}
							{ownBalance === 0 ? overview.paid : overview.unpaid}
						</span>
					</div>
					<dl className="mt-6 space-y-4 text-sm">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<dt className="text-[#5b6961]">{overview.amountDue}</dt>
							<dd className="font-bold text-[#183d35]">
								<bdi>{money.format(ownPayment.amountDue)}</bdi>
							</dd>
						</div>
						<div className="flex flex-wrap items-center justify-between gap-2">
							<dt className="text-[#5b6961]">{overview.amountPaid}</dt>
							<dd className="font-bold text-[#183d35]">
								<bdi>{money.format(ownPayment.amountPaid)}</bdi>
							</dd>
						</div>
						<div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#dce5dd] pt-4">
							<dt className="font-bold text-[#183d35]">{overview.remaining}</dt>
							<dd className="text-2xl font-extrabold text-[#183d35]">
								<bdi>{money.format(ownBalance)}</bdi>
							</dd>
						</div>
					</dl>
				</>
			) : <p className="py-10 text-sm leading-relaxed text-[#5b6961]">{overview.noApartment}</p>}

			<div className="mt-auto pt-5">
				<Link href={`/${lang}/buildings/${buildingId}/monthly-payments`} className="flex min-h-11 items-center justify-between gap-3 rounded-md border-t border-[#dce5dd] pt-4 text-sm font-bold text-[#245f51] hover:text-[#183d35] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#245f51]">{overview.viewPayments}<ArrowRight aria-hidden="true" className="size-4 shrink-0 rtl:rotate-180" /></Link>
			</div>
		</section>
	);
}
