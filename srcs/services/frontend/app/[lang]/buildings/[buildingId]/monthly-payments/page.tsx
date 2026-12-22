import MonthlyPayments from "@/components/monthly-payments/monthly-payments";

type PageProps = {
	params: Promise<{ lang: string; buildingId: string }>;
};

export default async function Page({ params }: PageProps) {
	const { lang } = await params;
	const locale = lang === "fr" || lang === "ar" ? lang : "en";

	return <MonthlyPayments locale={locale} />;
}
