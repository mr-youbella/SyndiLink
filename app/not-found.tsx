import type { Metadata } from "next";
import localFont from "next/font/local";
import { NotFoundScreen } from "@/components/ui/not-found-screen";
import { messages } from "@/lib/langs/messages";
import "./globals.css";

const manrope = localFont({
	src: "../public/fonts/manrope-variable.ttf",
	weight: "200 800",
	display: "swap",
	adjustFontFallback: false,
	variable: "--font-manrope",
});

const arabic = localFont({
	src: "../public/fonts/noto-sans-arabic-variable.ttf",
	weight: "100 900",
	display: "swap",
	adjustFontFallback: false,
	variable: "--font-arabic",
});

export const metadata: Metadata = {
	title: "404 | SyndiLink",
	description: messages.en.notFound.description,
	robots: { index: false },
};

export default function NotFound() {
	return (
		<div className={`${manrope.variable} ${arabic.variable} bg-[#f7f8f4] font-[family-name:var(--font-manrope),var(--font-arabic),sans-serif] text-[#1f2925] selection:bg-[#dce5dd] selection:text-[#183d35]`}>
			<NotFoundScreen />
		</div>
	);
}
