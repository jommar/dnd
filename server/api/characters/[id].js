// Character CRUD operations
import db from '~/lib/db.js';
import { requireAuth } from '../../middleware/auth.js';

// GET /api/characters/[id] - Get specific character
export default defineEventHandler(async (event) => {
  try {
    const auth = await requireAuth(event);
    const userId = auth.userId;
    const characterId = event.context.params?.id;

    if (!characterId) {
      throw createError({
        statusCode: 400,
        message: 'Character ID required',
      });
    }

    const character = await db('characters')
      .select(
        'id', 'user_id', 'name', 'race', 'class', 'level', 'experience',
        'strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma',
        'hit_points', 'max_hit_points', 'armor_class', 'speed',
        'inventory', 'equipment', 'spells',
        'background', 'personality', 'appearance',
        'created_at', 'updated_at'
      )
      .where({ id: characterId, user_id: userId })
      .first();

    if (!character) {
      throw createError({
        statusCode: 404,
        message: 'Character not found',
      });
    }

    return {
      success: true,
      data: character,
    };
  } catch (error) {
    if (error.statusCode) throw error;
    console.error('Error fetching character:', error);
    throw createError({
      statusCode: 500,
      message: 'Failed to fetch character',
    });
  }
});
