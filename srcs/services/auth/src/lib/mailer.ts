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
