import { OAuth2Client } from 'google-auth-library';
import { getGoogleCallbackUrl } from '../../utils/google-oauth.js';

// Google OAuth authentication endpoint
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const redirectUri = getGoogleCallbackUrl(event, config);
  
  const client = new OAuth2Client(
    config.googleClientId,
    config.googleClientSecret,
    redirectUri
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
