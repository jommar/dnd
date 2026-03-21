// PUT /api/characters/[id] - Update character
import db from '~/lib/db.js';
import { requireAuth } from '../../middleware/auth.js';

export default defineEventHandler(async (event) => {
  try {
    const auth = await requireAuth(event);
    const userId = auth.userId;
    const characterId = event.context.params?.id;
    const body = await readBody(event);

    if (!characterId) {
      throw createError({
        statusCode: 400,
        message: 'Character ID required',
      });
    }

    // Check if character belongs to user
    const existing = await db('characters')
      .where({ id: characterId, user_id: userId })
      .first();

    if (!existing) {
      throw createError({
        statusCode: 404,
        message: 'Character not found',
      });
    }

    // Build update object (only allow specific fields)
    const allowedFields = [
      'name', 'race', 'class', 'level', 'experience',
      'strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma',
      'hit_points', 'max_hit_points', 'armor_class', 'speed',
      'inventory', 'equipment', 'spells',
      'background', 'personality', 'appearance'
    ];

    const updateData = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    // Validate attribute ranges if provided
    const attributes = ['strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma'];
    for (const attr of attributes) {
      if (updateData[attr]) {
        const value = parseInt(updateData[attr]);
        if (isNaN(value) || value < 1 || value > 30) {
          throw createError({
            statusCode: 400,
            message: `${attr} must be between 1 and 30`,
          });
        }
      }
    }

    const updatedCharacter = await db('characters')
      .where({ id: characterId, user_id: userId })
      .update(updateData)
      .returning('*')
      .first();

    return {
      success: true,
      message: 'Character updated successfully',
      data: updatedCharacter,
    };
  } catch (error) {
    if (error.statusCode) throw error;
    console.error('Error updating character:', error);
    throw createError({
      statusCode: 500,
      message: 'Failed to update character',
    });
  }
});
