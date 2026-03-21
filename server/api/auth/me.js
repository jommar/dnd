import jwt from 'jsonwebtoken';
import db from '~/lib/db';

// GET /api/auth/me - Get current user info
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  
  // Handle SKIP_AUTHENTICATION
  if (process.env.SKIP_AUTHENTICATION === 'true') {
    return {
      success: true,
      user: {
        id: 'temp-user-id',
        email: 'temp@example.com',
        display_name: 'Temp User (Auth Skipped)',
        avatar_url: null,
      },
    };
  }

  // Try to get token from cookie or session
  let token = getCookie(event, 'auth_token');
  
  if (!token && event.context.session) {
    token = event.context.session.token;
  }

  if (!token) {
    return {
      success: false,
      message: 'Not authenticated',
      user: null,
    };
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    const user = await db('users').where({ id: decoded.userId }).first();

    if (!user || !user.is_active) {
      return {
        success: false,
        message: 'User not found or inactive',
        user: null,
      };
    }

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        display_name: user.display_name,
        avatar_url: user.avatar_url,
      },
    };
  } catch (error) {
    return {
      success: false,
      message: 'Invalid token',
      user: null,
    };
  }
});
