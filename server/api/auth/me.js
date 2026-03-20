// GET /api/auth/me - Get current user info
import { optionalAuth, getUserById } from '../../middleware/auth.js';

export default defineEventHandler(async (event) => {
  try {
    const auth = await optionalAuth(event);
    
    if (!auth) {
      return {
        success: false,
        message: 'Not authenticated',
        user: null,
      };
    }
    
    const user = await getUserById(auth.userId);
    
    if (!user) {
      event.res.setHeader('Set-Cookie', 
        'dnd_session=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax'
      );
      
      return {
        success: false,
        message: 'User not found',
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
        is_active: user.is_active,
      },
    };
  } catch (error) {
    console.error('Error fetching user:', error);
    return {
      success: false,
      message: 'Failed to fetch user info',
      user: null,
    };
  }
});