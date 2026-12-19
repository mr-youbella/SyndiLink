import Polls from "@/components/polls/polls";
import { messages } from "@/lib/langs/messages";

type PageProps = {
	params: Promise<{ lang: string; buildingId: string }>;
};

export default async function Page({ params }: PageProps) {
	const { lang } = await params;
	const locale = lang === "fr" || lang === "ar" ? lang : "en";

	return <Polls locale={locale} copy={messages[locale]} />;
}
