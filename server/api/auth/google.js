import { OAuth2Client } from 'google-auth-library';

// Google OAuth authentication endpoint
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  
  const client = new OAuth2Client(
    config.googleClientId,
    config.googleClientSecret,
    `${config.public.appUrl}/api/auth/google/callback`
  );

  const authorizeUrl = client.generateAuthUrl({
    access_type: 'offline',
    scope: [
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/userinfo.email',
    ],
    prompt: 'consent',
  });

  return sendRedirect(event, authorizeUrl);
});
