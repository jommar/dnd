import db from "~/lib/db.js";
import { requireAuth } from "../../../middleware/auth.js";

async function getSessionWithPlayerCount(sessionId) {
  return db("game_sessions")
    .select(
      "game_sessions.*",
      db.raw(
        "(SELECT COUNT(*) FROM session_players WHERE session_players.session_id = game_sessions.id) as player_count",
      ),
    )
    .where("game_sessions.id", sessionId)
    .first();
}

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

    if (method === "POST") {
      const body = (await readBody(event)) || {};
      const session = await getSessionWithPlayerCount(sessionId);

      if (!session) {
        throw createError({
          statusCode: 404,
          message: "Session not found",
        });
      }

      if (session.status !== "pending" && session.status !== "active") {
        throw createError({
          statusCode: 400,
          message: "This session cannot be joined right now",
        });
      }

      const existingMembership = await db("session_players")
        .where({ session_id: sessionId, user_id: userId })
        .first();

      if (existingMembership) {
        return {
          success: true,
          message: "Already joined this session",
          data: {
            sessionId,
            playerCount: Number(session.player_count) || 0,
          },
        };
      }

      if ((Number(session.player_count) || 0) >= session.max_players) {
        throw createError({
          statusCode: 400,
          message: "Session is full",
        });
      }

      let characterId = body.characterId;
      if (!characterId) {
        const fallbackCharacter = await db("characters")
          .select("id")
          .where({ user_id: userId })
          .orderBy("created_at", "asc")
          .first();

        characterId = fallbackCharacter?.id;
      }

      if (!characterId) {
        throw createError({
          statusCode: 400,
          message: "Create a character before joining a session",
        });
      }

      const selectedCharacter = await db("characters")
        .select("id")
        .where({ id: characterId, user_id: userId })
        .first();

      if (!selectedCharacter) {
        throw createError({
          statusCode: 400,
          message: "Selected character is invalid for this user",
        });
      }

      await db("session_players").insert({
        session_id: sessionId,
        user_id: userId,
        character_id: selectedCharacter.id,
      });

      return {
        success: true,
        message: "Joined session successfully",
        data: {
          sessionId,
          characterId: selectedCharacter.id,
          playerCount: (Number(session.player_count) || 0) + 1,
        },
      };
    }

    if (method === "DELETE") {
      const deletedCount = await db("session_players")
        .where({ session_id: sessionId, user_id: userId })
        .del();

      if (deletedCount === 0) {
        throw createError({
          statusCode: 404,
          message: "You are not in this session",
        });
      }

      const session = await getSessionWithPlayerCount(sessionId);

      return {
        success: true,
        message: "Left session successfully",
        data: {
          sessionId,
          playerCount: Number(session?.player_count) || 0,
        },
      };
    }

    throw createError({
      statusCode: 405,
      message: "Method not allowed",
    });
  } catch (error) {
    if (error.statusCode) throw error;
    console.error("Error handling session membership:", error);
    throw createError({
      statusCode: 500,
      message: "Failed to update session membership",
    });
  }
});
