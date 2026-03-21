// Authentication middleware for protected routes
import jwt from 'jsonwebtoken';
import db from '~/lib/db';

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
    return { userId: 'temp-user-id', email: 'temp@example.com' };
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
    return { userId: 'temp-user-id', email: 'temp@example.com' };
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
    return {
      id: userId,
      email: 'temp@example.com',
      display_name: 'Temp User',
      avatar_url: null,
      is_active: true,
    };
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
