import { randomUUID } from 'node:crypto';
import db from '~/lib/db.js';
import { requireAuth } from '../../../middleware/auth.js';

const messageTypes = new Set(['chat', 'action', 'dice_roll', 'system', 'gm_narrative']);
const senderTypes = new Set(['player', 'gm', 'system']);

function parseMetadata(value) {
  if (!value) {
    return null;
  }

  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }

  return value;
}

function formatMessage(message) {
  const metadata = parseMetadata(message.metadata);
  let sender = 'System';

  if (message.sender_type === 'player') {
    sender = message.character_name || message.sender_name || 'Player';
  } else if (message.sender_type === 'gm') {
    sender = message.sender_name || 'AI Game Master';
  } else if (message.message_type === 'gm_narrative') {
    sender = 'AI Game Master';
  }

  return {
    id: message.id,
    sessionId: message.session_id,
    senderType: message.sender_type,
    senderId: message.sender_id,
    characterId: message.character_id,
    sender,
    text: message.content,
    messageType: message.message_type,
    metadata,
    createdAt: message.created_at,
    time: new Date(message.created_at).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
}

async function getSessionAccess(sessionId, userId) {
  const session = await db('game_sessions')
    .select('id', 'game_master_id')
    .where({ id: sessionId })
    .first();

  if (!session) {
    throw createError({
      statusCode: 404,
      message: 'Session not found',
    });
  }

  const membership = await db('session_players')
    .select('character_id')
    .where({ session_id: sessionId, user_id: userId })
    .first();

  const isGameMaster = session.game_master_id === userId;
  const canAccess = isGameMaster || Boolean(membership);

  if (!canAccess) {
    throw createError({
      statusCode: 403,
      message: 'Join the session before accessing messages',
    });
  }

  return {
    isGameMaster,
    membership,
  };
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
        message: 'Session ID required',
      });
    }

    const { isGameMaster, membership } = await getSessionAccess(sessionId, userId);

    if (method === 'GET') {
      const { limit = 100 } = getQuery(event);
      const messages = await db('game_messages')
        .select(
          'game_messages.*',
          'characters.name as character_name',
          'users.display_name as sender_name'
        )
        .leftJoin('characters', 'game_messages.character_id', 'characters.id')
        .leftJoin('users', 'game_messages.sender_id', 'users.id')
        .where('game_messages.session_id', sessionId)
        .orderBy('game_messages.created_at', 'asc')
        .limit(Math.min(parseInt(limit, 10) || 100, 200));

      return {
        success: true,
        data: messages.map(formatMessage),
      };
    }

    if (method === 'POST') {
      const body = await readBody(event);
      const content = body.content?.trim();

      if (!content) {
        throw createError({
          statusCode: 400,
          message: 'Message content is required',
        });
      }

      const messageType = messageTypes.has(body.messageType) ? body.messageType : 'chat';
      let senderType = senderTypes.has(body.senderType) ? body.senderType : 'player';

      if (senderType === 'player' && !membership && !isGameMaster) {
        throw createError({
          statusCode: 403,
          message: 'Join the session before sending player messages',
        });
      }

      if ((senderType === 'gm' || senderType === 'system') && !isGameMaster) {
        senderType = body.aiGenerated ? 'gm' : 'system';
      }

      let characterId = null;
      if (senderType === 'player') {
        characterId = body.characterId || membership?.character_id || null;

        if (characterId) {
          const character = await db('characters')
            .select('id')
            .where({ id: characterId, user_id: userId })
            .first();

          if (!character) {
            throw createError({
              statusCode: 400,
              message: 'Selected character is invalid for this user',
            });
          }
        }
      }

      const messageId = randomUUID();
      const insertData = {
        id: messageId,
        session_id: sessionId,
        sender_type: senderType,
        sender_id: senderType === 'player' || (senderType === 'gm' && isGameMaster) ? userId : null,
        character_id: characterId,
        content,
        message_type: messageType,
        metadata: body.metadata ? JSON.stringify(body.metadata) : null,
      };

      await db('game_messages').insert(insertData);

      const createdMessage = await db('game_messages')
        .select(
          'game_messages.*',
          'characters.name as character_name',
          'users.display_name as sender_name'
        )
        .leftJoin('characters', 'game_messages.character_id', 'characters.id')
        .leftJoin('users', 'game_messages.sender_id', 'users.id')
        .where('game_messages.id', messageId)
        .first();

      return {
        success: true,
        data: formatMessage(createdMessage),
      };
    }

    throw createError({
      statusCode: 405,
      message: 'Method not allowed',
    });
  } catch (error) {
    if (error.statusCode) throw error;
    console.error('Error handling session messages:', error);
    throw createError({
      statusCode: 500,
      message: 'Failed to handle session messages',
    });
  }
});
