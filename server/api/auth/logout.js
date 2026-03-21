// POST /api/auth/logout - Logout user
export default defineEventHandler(async (event) => {
  // Clear the auth cookie
  deleteCookie(event, 'auth_token', {
    path: '/',
  });

  // Clear the session if available
  if (event.context.session) {
    // Depending on the session module, we might need different ways to clear it
    // For @sidebase/nuxt-session, we can usually just nullify the data or use a clear method
    event.context.session.user = null;
    event.context.session.token = null;
  }

  return {
    success: true,
    message: 'Successfully logged out',
  };
});
