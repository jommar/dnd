// Character API routes
import db from "~/lib/db.js";
import { requireAuth } from "../../middleware/auth.js";

// GET /api/characters - List user's characters
export default defineEventHandler(async (event) => {
  try {
    const auth = await requireAuth(event);
    const userId = auth.userId;

    const characters = await db("characters")
      .select(
        "id",
        "name",
        "race",
        "class",
        "level",
        "experience",
        "strength",
        "dexterity",
        "constitution",
        "intelligence",
        "wisdom",
        "charisma",
        "hit_points",
        "max_hit_points",
        "armor_class",
        "speed",
        "background",
        "personality",
        "appearance",
        "created_at",
        "updated_at",
      )
      .where({ user_id: userId })
      .orderBy("created_at", "desc");

    return {
      success: true,
      data: characters,
      count: characters.length,
    };
  } catch (error) {
    console.error("Error fetching characters:", error);
    throw createError({
      statusCode: 500,
      message: "Failed to fetch characters",
    });
  }
});
