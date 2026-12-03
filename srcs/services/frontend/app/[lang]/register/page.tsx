import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthScreen } from "@/components/auth/auth-screen";
import { isLang, messages } from "@/lib/langs/messages";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
	const { lang } = await params;

	if (!isLang(lang))
		notFound();

	const copy = messages[lang].auth.register;

	return { title: `${copy.title} | SyndiLink`, description: copy.intro, robots: { index: false } };
}

export default async function RegisterPage({ params }: PageProps) {
	const { lang } = await params;

	if (!isLang(lang))
		notFound();

	return <AuthScreen mode="register" lang={lang} />;
}
