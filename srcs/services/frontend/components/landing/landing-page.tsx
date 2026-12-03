"use client";

import { Community } from "./community";
import { Faq } from "./faq";
import { Features } from "./features";
import { ClosingCta } from "./footer";
import { Header } from "./header";
import { Hero } from "./hero";
import { HowItWorks } from "./how-it-works";
import { Footer } from "../ui/footer";

export function LandingPage() {
	return (
		<div id="home">
			<Header />
			<main>
				<Hero />
				<Features />
				<HowItWorks />
				<Community />
				<Faq />
				<ClosingCta />
			</main>
			<Footer />
		</div>
	);
}
