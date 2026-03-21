// Authentication middleware for protected routes
import jwt from 'jsonwebtoken';
import db from '~/lib/db';

const DEMO_USER = {
  id: 'temp-user-id',
  google_id: 'temp-google-id',
  email: 'temp@example.com',
  display_name: 'Temp User',
  avatar_url: null,
  is_active: true,
};

export async function ensureDemoUser() {
  await db('users')
    .insert(DEMO_USER)
    .onConflict('id')
    .merge({
      google_id: DEMO_USER.google_id,
      email: DEMO_USER.email,
      display_name: DEMO_USER.display_name,
      avatar_url: DEMO_USER.avatar_url,
      is_active: DEMO_USER.is_active,
      updated_at: db.fn.now(),
      last_login_at: db.fn.now(),
    });

  return DEMO_USER;
}

export async function verifyToken(token) {
  const config = useRuntimeConfig();
  try {
    return jwt.verify(token, config.jwtSecret);
  } catch (error) {
    return null;
  }
}

export async function requireAuth(event) {
  if (process.env.SKIP_AUTHENTICATION === 'true') {
    const user = await ensureDemoUser();
    return { userId: user.id, email: user.email };
  }

  const config = useRuntimeConfig();
  let token = getCookie(event, 'auth_token');
  
  if (!token && event.context.session) {
    token = event.context.session.token;
  }
  
  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized: Missing token',
    });
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    return decoded;
  } catch (error) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized: Invalid token',
    });
  }
}

export async function optionalAuth(event) {
  if (process.env.SKIP_AUTHENTICATION === 'true') {
    const user = await ensureDemoUser();
    return { userId: user.id, email: user.email };
  }

  const config = useRuntimeConfig();
  let token = getCookie(event, 'auth_token');
  
  if (!token && event.context.session) {
    token = event.context.session.token;
  }
  
  if (!token) return null;

  try {
    return jwt.verify(token, config.jwtSecret);
  } catch (error) {
    return null;
  }
}

export function generateToken(userId, email) {
  const config = useRuntimeConfig();
  return jwt.sign({ userId, email }, config.jwtSecret, { expiresIn: '24h' });
}

export async function getUserById(userId) {
  if (userId === 'temp-user-id') {
    return ensureDemoUser();
  }
  return await db('users').where({ id: userId }).first();
}

export async function isUserActive(userId) {
  if (userId === 'temp-user-id') return true;
  const user = await db('users').where({ id: userId }).select('is_active').first();
  return user?.is_active || false;
}

// Default export for Nuxt middleware
export default defineEventHandler(async (event) => {
  // Pass through by default, but can be used to protect certain patterns
  return;
});
