import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import db from '~/lib/db';
import { getGoogleCallbackUrl } from '../../../utils/google-oauth.js';

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const code = query.code;

  if (!code) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Missing authorization code',
    });
  }

  const config = useRuntimeConfig();
  const redirectUri = getGoogleCallbackUrl(event, config);
  const client = new OAuth2Client(
    config.googleClientId,
    config.googleClientSecret,
    redirectUri
  );

  try {
    const { tokens } = await client.getToken(code);
    client.setCredentials(tokens);

    // Get user info from Google
    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: config.googleClientId,
    });
    const payload = ticket.getPayload();

    const { sub: googleId, email, name, picture } = payload;

    // Check if user exists in database
    let user = await db('users').where({ google_id: googleId }).first();

    if (!user) {
      // Create new user
      user = {
        id: uuidv4(),
        google_id: googleId,
        email: email,
        display_name: name,
        avatar_url: picture,
        created_at: new Date(),
        updated_at: new Date(),
        last_login_at: new Date(),
        is_active: true,
      };
      await db('users').insert(user);
    } else {
      // Update existing user
      await db('users')
        .where({ id: user.id })
        .update({
          display_name: name,
          avatar_url: picture,
          updated_at: new Date(),
          last_login_at: new Date(),
        });
      
      // Fetch updated user
      user = await db('users').where({ id: user.id }).first();
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      config.jwtSecret,
      { expiresIn: '24h' }
    );

    // Set token in cookie
    setCookie(event, 'auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24, // 1 day
      path: '/',
      sameSite: 'lax',
    });

    // Update session if available
    if (event.context.session) {
      event.context.session.user = {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        avatarUrl: user.avatar_url,
      };
      event.context.session.token = token;
    }

    // Redirect to dashboard
    return sendRedirect(event, '/dashboard');
  } catch (error) {
    console.error('Google OAuth callback error:', error);
    return sendRedirect(event, '/?error=auth_failed');
  }
});
