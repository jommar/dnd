// GET /api/auth/me - Get current user info - placeholder
export default defineEventHandler(async (event) => {
  return {
    success: false,
    message: 'Authentication is temporarily disabled',
    user: null,
  };
});
