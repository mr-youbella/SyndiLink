import VerifyEmail from "@/components/verify-email/verify-email-form";
import { Suspense } from "react";

export default function LoginPage() {
	return (
		<Suspense fallback={<div />}>
			<VerifyEmail />
		</Suspense>
	);
}
