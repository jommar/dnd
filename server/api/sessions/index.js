// Game Session API routes
import { randomUUID } from "node:crypto";
import db from "~/lib/db.js";
import {
  getUserById,
  requireAuth,
  optionalAuth,
} from "../../middleware/auth.js";

export default defineEventHandler(async (event) => {
  try {
    const method = getMethod(event);

    if (method === "GET") {
      const auth = await optionalAuth(event);
      const userId = auth ? auth.userId : null;

      const { status, limit = 20, offset = 0 } = getQuery(event);

      let query = db("game_sessions")
        .select(
          "game_sessions.*",
          "users.display_name as game_master_name",
          "users.avatar_url as game_master_avatar",
          db.raw(
            "(SELECT COUNT(*) FROM session_players WHERE session_players.session_id = game_sessions.id) as player_count",
          ),
        )
        .leftJoin("users", "game_sessions.game_master_id", "users.id")
        .where("game_sessions.status", "!=", "cancelled");

      if (
        status &&
        ["pending", "active", "paused", "completed"].includes(status)
      ) {
        query = query.where("game_sessions.status", status);
      }

      query = query
        .orderBy("game_sessions.created_at", "desc")
        .limit(Math.min(parseInt(limit, 10), 50))
        .offset(parseInt(offset, 10));

      let userSessions = [];
      if (userId) {
        userSessions = await db("session_players")
          .select("session_id")
          .where({ user_id: userId });
      }

      const sessions = await query;

      const formattedSessions = sessions.map((session) => ({
        id: session.id,
        name: session.name,
        description: session.description,
        status: session.status,
        maxPlayers: session.max_players,
        playerCount: Number(session.player_count) || 0,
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
        isPlayer: userId
          ? userSessions.some((sp) => sp.session_id === session.id)
          : false,
        isGameMaster: Boolean(userId) && session.game_master_id === userId,
      }));

      return {
        success: true,
        data: formattedSessions,
        count: formattedSessions.length,
        meta: {
          limit: parseInt(limit, 10),
          offset: parseInt(offset, 10),
          total: formattedSessions.length,
        },
      };
    }

    if (method === "POST") {
      const auth = await requireAuth(event);
      const userId = auth.userId;
      const body = await readBody(event);

      if (!body.name?.trim()) {
        throw createError({
          statusCode: 400,
          message: "Session name is required",
        });
      }

      const maxPlayers = parseInt(body.maxPlayers ?? body.max_players ?? 5, 10);
      if (Number.isNaN(maxPlayers) || maxPlayers < 1 || maxPlayers > 10) {
        throw createError({
          statusCode: 400,
          message: "Max players must be between 1 and 10",
        });
      }

      const user = await getUserById(userId);
      const sessionData = {
        id: randomUUID(),
        name: body.name.trim(),
        description: body.description?.trim() || "",
        game_master_id: userId,
        status: "pending",
        max_players: maxPlayers,
        current_turn_index: 0,
        settings: body.settings || {},
      };

      await db("game_sessions").insert(sessionData);

      return {
        success: true,
        message: "Session created successfully",
        data: {
          id: sessionData.id,
          name: sessionData.name,
          description: sessionData.description,
          status: sessionData.status,
          maxPlayers: sessionData.max_players,
          playerCount: 0,
          currentTurnIndex: sessionData.current_turn_index,
          gameMaster: {
            id: userId,
            name: user?.display_name || "Game Master",
            avatar: user?.avatar_url || null,
          },
          settings: sessionData.settings,
          createdAt: new Date().toISOString(),
          startedAt: null,
          endedAt: null,
          isPlayer: false,
          isGameMaster: true,
        },
      };
    }

    throw createError({
      statusCode: 405,
      message: "Method not allowed",
    });
  } catch (error) {
    if (error.statusCode) throw error;
    console.error("Error fetching sessions:", error);
    throw createError({
      statusCode: 500,
      message: "Failed to handle game sessions",
    });
  }
});
