// Authentication middleware for protected routes
import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import db from '~/lib/db';

const GUEST_USER_COOKIE = 'dnd_guest_user_id';

function buildGuestUser(userId) {
  const suffix = userId.slice(0, 8);

  return {
    id: userId,
    google_id: `guest-${userId}`,
    email: `guest-${userId}@local.invalid`,
    display_name: `Guest ${suffix}`,
    avatar_url: null,
    is_active: true,
  };
}

export async function ensureGuestUser(event) {
  let userId = getCookie(event, GUEST_USER_COOKIE);

  if (!userId) {
    userId = randomUUID();
    setCookie(event, GUEST_USER_COOKIE, userId, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  const guestUser = buildGuestUser(userId);

  await db('users')
    .insert(guestUser)
    .onConflict('id')
    .merge({
      google_id: guestUser.google_id,
      email: guestUser.email,
      display_name: guestUser.display_name,
      avatar_url: guestUser.avatar_url,
      is_active: guestUser.is_active,
      updated_at: db.fn.now(),
      last_login_at: db.fn.now(),
    });

  return guestUser;
}

export async function ensureDemoUser(event) {
  return ensureGuestUser(event);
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
    const user = await ensureGuestUser(event);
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
    const user = await ensureGuestUser(event);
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
  return await db('users').where({ id: userId }).first();
}

export async function isUserActive(userId) {
  const user = await db('users').where({ id: userId }).select('is_active').first();
  return user?.is_active || false;
}

// Default export for Nuxt middleware
export default defineEventHandler(async (event) => {
  // Pass through by default, but can be used to protect certain patterns
  return;
});
