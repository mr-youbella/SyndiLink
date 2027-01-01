import { OAuth2Client } from "google-auth-library";

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
const redirectUri = process.env.GOOGLE_REDIRECT_URI;

export const googleOAuthEnabled = Boolean(
    clientId && clientSecret && redirectUri
);

export const googleClient = googleOAuthEnabled ? new OAuth2Client({
	clientId,
	clientSecret,
	redirectUri
}) : null;
