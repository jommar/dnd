// Game Session API routes
import db from '../../../lib/db.js';
import { requireAuth, optionalAuth } from '../../middleware/auth.js';

// GET /api/sessions - List available sessions (public) + user's sessions
export default defineEventHandler(async (event) => {
  try {
    const auth = await optionalAuth(event);
    const userId = auth ? auth.userId : null;
    
    const { status, limit = 20, offset = 0 } = getQuery(event);
    
    // Build query for sessions
    let query = db('game_sessions')
      .select(
        'game_sessions.*',
        'users.display_name as game_master_name',
        'users.avatar_url as game_master_avatar',
        db.raw('(SELECT COUNT(*) FROM session_players WHERE session_players.session_id = game_sessions.id) as player_count')
      )
      .leftJoin('users', 'game_sessions.game_master_id', 'users.id')
      .where('game_sessions.status', '!=', 'cancelled')
      .orderBy('game_sessions.created_at', 'desc')
      .limit(Math.min(parseInt(limit), 50))
      .offset(parseInt(offset));
    
    // Filter by status if provided
    if (status && ['pending', 'active', 'paused', 'completed'].includes(status)) {
      query = query.where('game_sessions.status', status);
    }
    
    // If user is logged in, include sessions they're in
    let userSessions = [];
    if (userId) {
      userSessions = await db('session_players')
        .select('session_id')
        .where({ user_id: userId });
      
      const userSessionIds = userSessions.map(sp => sp.session_id);
      
      if (userSessionIds.length > 0) {
        query = query.orWhereIn('game_sessions.id', userSessionIds);
      }
    }
    
    const sessions = await query;
    
    // Format response
    const formattedSessions = sessions.map(session => ({
      id: session.id,
      name: session.name,
      description: session.description,
      status: session.status,
      maxPlayers: session.max_players,
      playerCount: session.player_count,
      currentTurnIndex: session.current_turn_index,
      gameMaster: {
        id: session.game_master_id,
        name: session.game_master_name,
        avatar: session.game_master_avatar,
      },
      settings: session.settings || {},
      createdAt: session.created_at,
      startedAt: session.started_at,
      endedAt: session.ended_at,
      isPlayer: userId ? userSessions.some(sp => sp.session_id === session.id) : false,
      isGameMaster: userId && session.game_master_id === userId,
    }));
    
    return {
      success: true,
      data: formattedSessions,
      count: formattedSessions.length,
      meta: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        total: formattedSessions.length,
      },
    };
  } catch (error) {
    console.error('Error fetching sessions:', error);
    throw createError({
      statusCode: 500,
      message: 'Failed to fetch game sessions',
    });
  }
});