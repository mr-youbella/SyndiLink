import ForgotPasswordForm from "@/components/forgot-password/forgot-password-form";

type Props = {
    searchParams: Promise<{ token?: string }>;
};

export const instant = false;

export default async function ResetPasswordPage({ searchParams }: Props) {
    const { token } = await searchParams;

    return (
        <ForgotPasswordForm
            type="new_password"
            token={token}
        />
    );
}
