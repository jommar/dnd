// DELETE /api/characters/[id] - Delete character
import db from '~/lib/db.js';
import { requireAuth } from '../../middleware/auth.js';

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

    const result = await db('characters')
      .where({ id: characterId, user_id: userId })
      .del();

    if (result === 0) {
      throw createError({
        statusCode: 404,
        message: 'Character not found',
      });
    }

    return {
      success: true,
      message: 'Character deleted successfully',
    };
  } catch (error) {
    if (error.statusCode) throw error;
    console.error('Error deleting character:', error);
    throw createError({
      statusCode: 500,
      message: 'Failed to delete character',
    });
  }
});
