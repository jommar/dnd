// Character CRUD operations
import db from '~/lib/db.js';
import { requireAuth } from '../../middleware/auth.js';

const characterFields = [
  'id', 'user_id', 'name', 'race', 'class', 'level', 'experience',
  'strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma',
  'hit_points', 'max_hit_points', 'armor_class', 'speed',
  'inventory', 'equipment', 'spells',
  'background', 'personality', 'appearance',
  'created_at', 'updated_at',
];

const updatableFields = [
  'name', 'race', 'class', 'level', 'experience',
  'strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma',
  'hit_points', 'max_hit_points', 'armor_class', 'speed',
  'inventory', 'equipment', 'spells',
  'background', 'personality', 'appearance',
];

function validateAttributes(data) {
  const attributes = ['strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma'];

  for (const attr of attributes) {
    if (data[attr] !== undefined) {
      const value = parseInt(data[attr], 10);
      if (Number.isNaN(value) || value < 1 || value > 30) {
        throw createError({
          statusCode: 400,
          message: `${attr} must be between 1 and 30`,
        });
      }
    }
  }
}

export default defineEventHandler(async (event) => {
  try {
    const auth = await requireAuth(event);
    const userId = auth.userId;
    const characterId = event.context.params?.id;
    const method = getMethod(event);

    if (!characterId) {
      throw createError({
        statusCode: 400,
        message: 'Character ID required',
      });
    }

    if (method === 'GET') {
      const character = await db('characters')
        .select(...characterFields)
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
    }

    if (method === 'PUT') {
      const body = await readBody(event);
      const updateData = {};

      for (const field of updatableFields) {
        if (body[field] !== undefined) {
          updateData[field] = body[field];
        }
      }

      validateAttributes(updateData);

      const updatedCharacter = await db('characters')
        .where({ id: characterId, user_id: userId })
        .update({
          ...updateData,
          updated_at: db.fn.now(),
        })
        .returning('*');

      const character = Array.isArray(updatedCharacter) ? updatedCharacter[0] : updatedCharacter;

      if (!character) {
        throw createError({
          statusCode: 404,
          message: 'Character not found',
        });
      }

      return {
        success: true,
        message: 'Character updated successfully',
        data: character,
      };
    }

    if (method === 'DELETE') {
      const deletedCount = await db('characters')
        .where({ id: characterId, user_id: userId })
        .del();

      if (deletedCount === 0) {
        throw createError({
          statusCode: 404,
          message: 'Character not found',
        });
      }

      return {
        success: true,
        message: 'Character deleted successfully',
      };
    }

    throw createError({
      statusCode: 405,
      message: 'Method not allowed',
    });
  } catch (error) {
    if (error.statusCode) throw error;
    console.error('Error handling character request:', error);
    throw createError({
      statusCode: 500,
      message: 'Failed to handle character request',
    });
  }
});
