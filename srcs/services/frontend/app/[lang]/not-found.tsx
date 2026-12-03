"use client";

import { NotFoundScreen } from "@/components/ui/not-found-screen";
import { useLanguage } from "@/lib/langs/language-provider";

export default function NotFound() {
	const { lang } = useLanguage();

	return <NotFoundScreen lang={lang} />;
}
