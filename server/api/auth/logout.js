// Logout endpoint - clears session cookie
export default defineEventHandler(async (event) => {
  // Clear the session cookie
  event.res.setHeader('Set-Cookie', 
    'dnd_session=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax'
  );

  return {
    success: true,
    message: 'Logged out successfully',
  };
});