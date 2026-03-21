// POST /api/characters - Create new character
import { randomUUID } from 'node:crypto';
import db from '~/lib/db.js';
import { requireAuth } from '../../middleware/auth.js';

export default defineEventHandler(async (event) => {
  try {
    const auth = await requireAuth(event);
    const userId = auth.userId;
    const body = await readBody(event);

    // Validate required fields
    const requiredFields = ['name', 'race', 'class'];
    for (const field of requiredFields) {
      if (!body[field]) {
        throw createError({
          statusCode: 400,
          message: `Missing required field: ${field}`,
        });
      }
    }

    // Validate attribute ranges (D&D 5e standard: 1-30 for max stats, 1-20 for normal)
    const attributes = ['strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma'];
    for (const attr of attributes) {
      if (body[attr] !== undefined) {
        const value = parseInt(body[attr]);
        if (isNaN(value) || value < 1 || value > 30) {
          throw createError({
            statusCode: 400,
            message: `${attr} must be between 1 and 30`,
          });
        }
      }
    }

    // Set defaults if not provided
    const characterData = {
      id: randomUUID(),
      user_id: userId,
      name: body.name,
      race: body.race,
      class: body.class,
      level: body.level || 1,
      experience: body.experience || 0,
      strength: body.strength || 10,
      dexterity: body.dexterity || 10,
      constitution: body.constitution || 10,
      intelligence: body.intelligence || 10,
      wisdom: body.wisdom || 10,
      charisma: body.charisma || 10,
      hit_points: body.hit_points || 10,
      max_hit_points: body.max_hit_points || 10,
      armor_class: body.armor_class || 10,
      speed: body.speed || 30,
      inventory: body.inventory || {},
      equipment: body.equipment || {},
      spells: body.spells || [],
      background: body.background || '',
      personality: body.personality || '',
      appearance: body.appearance || '',
    };

    const [newCharacter] = await db('characters')
      .insert(characterData)
      .returning('*');

    return {
      success: true,
      message: 'Character created successfully',
      data: newCharacter,
    };
  } catch (error) {
    if (error.statusCode) throw error;
    console.error('Error creating character:', error);
    throw createError({
      statusCode: 500,
      message: 'Failed to create character',
    });
  }
});
