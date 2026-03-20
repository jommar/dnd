// Google OAuth authentication endpoint
import { google } from 'google-auth-library';
import db from '../../../lib/db.js';
import { generateToken } from '../../middleware/auth.js';
import { config } from '../../../lib/config.js';

// Create Google OAuth client
const oauth2Client = new google.auth.OAuth2(
  config.auth.googleClientId,
  config.auth.googleClientSecret,
  `${config.app.url}/api/auth/google/callback`
);

// Handle Google OAuth callback
export default defineEventHandler(async (event) => {
  const { code } = getQuery(event);
  
  if (!code) {
    throw createError({
      statusCode: 400,
      message: 'Authorization code required',
    });
  }

  try {
    // Exchange code for tokens
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    // Get user info from Google
    const oauth2 = google.oauth2({ auth: oauth2Client, version: 'v2' });
    const googleUser = await oauth2.userinfo.get();

    const googleInfo = googleUser.data;
    
    // Check if user exists
    let user = await db('users')
      .where({ google_id: googleInfo.id })
      .first();

    if (!user) {
      // Create new user
      const [userId] = await db('users').insert({
        google_id: googleInfo.id,
        email: googleInfo.email,
        display_name: googleInfo.name,
        avatar_url: googleInfo.picture,
        last_login_at: db.fn.now(),
        is_active: true,
      }).returning('id');

      user = await db('users').where({ id: userId[0].id }).first();
    } else {
      // Update existing user
      await db('users')
        .where({ id: user.id })
        .update({
          email: googleInfo.email,
          display_name: googleInfo.name,
          avatar_url: googleInfo.picture,
          last_login_at: db.fn.now(),
          updated_at: db.fn.now(),
        });

      user = await db('users').where({ id: user.id }).first();
    }

    // Generate JWT token
    const token = generateToken(user.id);

    // Set HTTP-only cookie
    event.res.setHeader('Set-Cookie', 
      `dnd_session=${token}; HttpOnly; Path=/; Max-Age=86400; SameSite=Lax${config.app.url.startsWith('https') ? '; Secure' : ''}`
    );

    // Return user data and token
    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        display_name: user.display_name,
        avatar_url: user.avatar_url,
      },
      token,
    };
  } catch (error) {
    console.error('Google OAuth error:', error);
    throw createError({
      statusCode: 500,
      message: 'Authentication failed',
    });
  }
});