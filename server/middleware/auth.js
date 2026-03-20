// Authentication middleware for protected routes
import jwt from 'jsonwebtoken';
import db from '../../lib/db.js';
import { config } from '../../lib/config.js';

// Verify JWT token and extract user ID
export async function verifyToken(token) {
  try {
    const decoded = jwt.verify(token, config.auth.jwtSecret);
    return decoded;
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token expired');
    }
    throw new Error('Invalid token');
  }
}

// Middleware to require authentication
export function requireAuth(event) {
  const authHeader = event.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('No token provided');
  }
  
  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);
  
  return decoded;
}

// Middleware to optionally authenticate (for public routes that can benefit from user context)
export async function optionalAuth(event) {
  const authHeader = event.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  
  try {
    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);
    return decoded;
  } catch (error) {
    return null;
  }
}

// Generate JWT token for user
export function generateToken(userId) {
  const payload = {
    userId,
    iat: Math.floor(Date.now() / 1000),
  };
  
  return jwt.sign(payload, config.auth.jwtSecret, {
    expiresIn: '24h',
    algorithm: 'HS256',
  });
}

// Get user by ID
export async function getUserById(userId) {
  const user = await db('users')
    .select('id', 'google_id', 'email', 'display_name', 'avatar_url', 'is_active')
    .where({ id: userId })
    .first();
  
  return user;
}

// Check if user is active
export async function isUserActive(userId) {
  const user = await db('users')
    .select('is_active')
    .where({ id: userId })
    .first();
  
  return user ? user.is_active : false;
}