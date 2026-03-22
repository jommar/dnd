// Dice rolling endpoint
import { randomUUID } from "node:crypto";
import db from "~/lib/db.js";
import { requireAuth } from "../../middleware/auth.js";

export default defineEventHandler(async (event) => {
  try {
    const auth = await requireAuth(event);
    const userId = auth.userId;
    const body = await readBody(event);

    const { notation, sessionId, characterId, reason } = body;

    if (!notation) {
      throw createError({
        statusCode: 400,
        message: 'Dice notation required (e.g., "2d6+3")',
      });
    }

    // Parse dice notation
    const match = notation.match(/^(\d+)?d(\d+)([+-]\d+)?$/i);
    if (!match) {
      throw createError({
        statusCode: 400,
        message: 'Invalid dice notation. Use format like "2d6+3" or "1d20"',
      });
    }

    const count = parseInt(match[1]) || 1;
    const sides = parseInt(match[2]);
    const modifier = match[3] ? parseInt(match[3]) : 0;

    if (count < 1 || count > 100) {
      throw createError({
        statusCode: 400,
        message: "Number of dice must be between 1 and 100",
      });
    }

    if (sides < 2 || sides > 1000) {
      throw createError({
        statusCode: 400,
        message: "Dice sides must be between 2 and 1000",
      });
    }

    // Roll dice
    const results = [];
    let total = 0;
    for (let i = 0; i < count; i++) {
      const roll = Math.floor(Math.random() * sides) + 1;
      results.push(roll);
      total += roll;
    }
    total += modifier;

    // Store roll in database if session is provided
    if (sessionId) {
      await db("dice_rolls").insert({
        id: randomUUID(),
        session_id: sessionId,
        user_id: userId,
        character_id: characterId || null,
        dice_notation: notation,
        results: JSON.stringify(results),
        total: total,
        reason: reason || "",
      });
    }

    return {
      success: true,
      data: {
        notation,
        count,
        sides,
        modifier,
        results,
        total,
        rolledBy: userId,
        characterId: characterId || null,
        reason: reason || "",
        timestamp: new Date().toISOString(),
      },
    };
  } catch (error) {
    if (error.statusCode) throw error;
    console.error("Error rolling dice:", error);
    throw createError({
      statusCode: 500,
      message: "Failed to roll dice",
    });
  }
});
