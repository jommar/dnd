// Authentication middleware for protected routes - stub version
export async function verifyToken(token) {
  return { userId: 'temp-user-id' };
}

export function requireAuth(event) {
  return { userId: 'temp-user-id' };
}

export async function optionalAuth(event) {
  return null; // Always return null since auth is disabled
}

export function generateToken(userId) {
  return 'temp-token';
}

export async function getUserById(userId) {
  return {
    id: userId,
    email: 'temp@example.com',
    display_name: 'Temp User',
    avatar_url: null,
    is_active: true,
  };
}

export async function isUserActive(userId) {
  return true;
}

// Default export for Nuxt middleware
export default function authMiddleware(event) {
  // This is a simple middleware that can be extended
  // For now, just pass through
  return;
}
