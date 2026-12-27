import nodemailer from "nodemailer"

export const transporter = nodemailer.createTransport({
	host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
})

export const sendVerificationEmail = async (
    email: string,
    code: string,
) => {
    await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: email,
        subject: "Verify your SyndiLink email",
        text: `Your verification code is: ${code}. It expires in 10 minutes.`,
    });
};

export const sendPasswordResetEmail = async (
	email: string,
	link: string,
) => {
	await transporter.sendMail({
		from: process.env.SMTP_FROM,
		to: email,
		subject: "Reset password SyndiLink",
		text: `You requested a password reset. Click the following link to reset your password: ${link}. This link expires in 10 minutes.`,
	})
}
