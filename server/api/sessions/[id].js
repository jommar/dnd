import db from "~/lib/db.js";
import { requireAuth } from "../../middleware/auth.js";

export default defineEventHandler(async (event) => {
  try {
    const auth = await requireAuth(event);
    const userId = auth.userId;
    const sessionId = event.context.params?.id;
    const method = getMethod(event);

    if (!sessionId) {
      throw createError({
        statusCode: 400,
        message: "Session ID required",
      });
    }

    const session = await db("game_sessions")
      .select(
        "game_sessions.*",
        "users.display_name as game_master_name",
        "users.avatar_url as game_master_avatar",
        db.raw(
          "(SELECT COUNT(*) FROM session_players WHERE session_players.session_id = game_sessions.id) as player_count",
        ),
      )
      .leftJoin("users", "game_sessions.game_master_id", "users.id")
      .where("game_sessions.id", sessionId)
      .first();

    if (!session) {
      throw createError({
        statusCode: 404,
        message: "Session not found",
      });
    }

    if (method === "GET") {
      const membership = await db("session_players")
        .select(
          "session_players.character_id",
          "characters.name as character_name",
        )
        .leftJoin("characters", "session_players.character_id", "characters.id")
        .where("session_players.session_id", sessionId)
        .where("session_players.user_id", userId)
        .first();

      return {
        success: true,
        data: {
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
          isPlayer: Boolean(membership),
          isGameMaster: session.game_master_id === userId,
          membershipCharacterId: membership?.character_id || null,
          membershipCharacterName: membership?.character_name || null,
        },
      };
    }

    if (method === "DELETE") {
      if (session.game_master_id !== userId) {
        throw createError({
          statusCode: 403,
          message: "Only the session creator can delete this session",
        });
      }

      await db("game_sessions")
        .where({ id: sessionId, game_master_id: userId })
        .del();

      return {
        success: true,
        message: "Session deleted successfully",
        data: {
          id: sessionId,
        },
      };
    }

    throw createError({
      statusCode: 405,
      message: "Method not allowed",
    });
  } catch (error) {
    if (error.statusCode) throw error;
    console.error("Error fetching session:", error);
    throw createError({
      statusCode: 500,
      message: "Failed to fetch session",
    });
  }
});
