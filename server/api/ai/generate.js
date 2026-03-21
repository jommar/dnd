import db from '~/lib/db.js';
import { createEventStream } from 'h3';
import { requireAuth } from '../../middleware/auth.js';

const encoder = new TextEncoder();

function parseJsonField(value) {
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

function formatRecentMessages(messages) {
  return messages.map((message) => {
    const speaker = message.character_name || message.sender_name || (message.sender_type === 'gm' ? 'AI Game Master' : 'System');
    return `${speaker} (${message.message_type}): ${message.content}`;
  }).join('\n');
}

async function getSessionContext(sessionId, userId) {
  const session = await db('game_sessions')
    .select(
      'game_sessions.id',
      'game_sessions.name',
      'game_sessions.description',
      'game_sessions.game_master_id',
      'game_sessions.status',
      'game_sessions.settings',
      'users.display_name as game_master_name'
    )
    .leftJoin('users', 'game_sessions.game_master_id', 'users.id')
    .where('game_sessions.id', sessionId)
    .first();

  if (!session) {
    throw createError({
      statusCode: 404,
      message: 'Session not found',
    });
  }

  const membership = await db('session_players')
    .select('session_players.character_id', 'characters.name as character_name')
    .leftJoin('characters', 'session_players.character_id', 'characters.id')
    .where('session_players.session_id', sessionId)
    .where('session_players.user_id', userId)
    .first();

  const isGameMaster = session.game_master_id === userId;
  if (!membership && !isGameMaster) {
    throw createError({
      statusCode: 403,
      message: 'Join the session before requesting AI narration',
    });
  }

  const players = await db('session_players')
    .select(
      'characters.name as character_name',
      'characters.race as character_race',
      'characters.class as character_class',
      'characters.level as character_level',
      'users.display_name as player_name'
    )
    .leftJoin('characters', 'session_players.character_id', 'characters.id')
    .leftJoin('users', 'session_players.user_id', 'users.id')
    .where('session_players.session_id', sessionId)
    .orderBy('session_players.joined_at', 'asc');

  const recentMessages = await db('game_messages')
    .select(
      'game_messages.sender_type',
      'game_messages.message_type',
      'game_messages.content',
      'game_messages.metadata',
      'characters.name as character_name',
      'users.display_name as sender_name'
    )
    .leftJoin('characters', 'game_messages.character_id', 'characters.id')
    .leftJoin('users', 'game_messages.sender_id', 'users.id')
    .where('game_messages.session_id', sessionId)
    .orderBy('game_messages.created_at', 'desc')
    .limit(20);

  return {
    session,
    membership,
    players,
    recentMessages: recentMessages.reverse(),
  };
}

function createProviderRequestBody({ runtimeConfig, messages, stream = false }) {
  return {
    model: runtimeConfig.aiModel,
    messages,
    max_tokens: runtimeConfig.aiMaxTokens,
    temperature: 0.7,
    stream,
  };
}

async function createProviderResponse({ runtimeConfig, messages, signal }) {
  return fetch(`${runtimeConfig.openrouterBaseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${runtimeConfig.openrouterApiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': runtimeConfig.public.appUrl,
      'X-Title': 'D&D Tabletop Game',
    },
    body: JSON.stringify(createProviderRequestBody({
      runtimeConfig,
      messages,
      stream: true,
    })),
    signal,
  });
}

function encodeSse(event, payload) {
  return encoder.encode(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
}

function parseSseEvent(rawEvent) {
  const lines = rawEvent.split(/\r?\n/);
  let event = 'message';
  const dataLines = [];

  for (const line of lines) {
    if (!line || line.startsWith(':')) continue;

    if (line.startsWith('event:')) {
      event = line.slice(6).trim();
      continue;
    }

    if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).trimStart());
    }
  }

  return {
    event,
    data: dataLines.join('\n'),
  };
}

function splitSseBuffer(buffer) {
  const events = [];
  let remaining = buffer;

  while (true) {
    const boundaryMatch = remaining.match(/\r?\n\r?\n/);

    if (!boundaryMatch || boundaryMatch.index == null) {
      break;
    }

    const boundaryIndex = boundaryMatch.index;
    const boundaryLength = boundaryMatch[0].length;
    events.push(remaining.slice(0, boundaryIndex));
    remaining = remaining.slice(boundaryIndex + boundaryLength);
  }

  return {
    events,
    remaining,
  };
}

function streamProviderResponse({ event, providerResponse, runtimeConfig, prompt, sessionId }) {
  if (!providerResponse.body) {
    throw createError({
      statusCode: 502,
      message: 'OpenRouter did not return a stream body',
    });
  }

  const eventStream = createEventStream(event);
  const reader = providerResponse.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let accumulatedText = '';
  let usage = null;
  let responseModel = runtimeConfig.aiModel;
  let streamErrored = false;

  const pump = async () => {
    try {
      while (true) {
        const { value, done } = await reader.read();

        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const parsedBuffer = splitSseBuffer(buffer);
        const rawEvents = parsedBuffer.events;
        buffer = parsedBuffer.remaining;

        for (const rawEvent of rawEvents) {
          const parsed = parseSseEvent(rawEvent);

          if (!parsed.data || parsed.data === '[DONE]') {
            continue;
          }

          let chunk;

          try {
            chunk = JSON.parse(parsed.data);
          } catch {
            continue;
          }

          responseModel = chunk.model || responseModel;
          if (chunk.usage) {
            usage = chunk.usage;
          }

          if (chunk.error) {
            streamErrored = true;
            console.error('OpenRouter streaming error:', {
              model: responseModel,
              sessionId: sessionId || null,
              prompt,
              error: chunk.error,
            });

            await eventStream.push({
              event: 'error',
              data: chunk.error.message || 'Provider returned an error during streaming',
            });
            await reader.cancel();
            await eventStream.close();
            return;
          }

          const content = chunk.choices?.[0]?.delta?.content;
          if (content) {
            accumulatedText += content;
            await eventStream.push({
              event: 'token',
              data: content,
            });
          }
        }
      }

      buffer += decoder.decode();
      if (buffer.trim()) {
        const parsed = parseSseEvent(buffer);
        if (parsed.data && parsed.data !== '[DONE]') {
          try {
            const chunk = JSON.parse(parsed.data);
            responseModel = chunk.model || responseModel;
            if (chunk.usage) {
              usage = chunk.usage;
            }
            const content = chunk.choices?.[0]?.delta?.content;
            if (content) {
              accumulatedText += content;
              await eventStream.push({
                event: 'token',
                data: content,
              });
            }
          } catch {
            // Ignore incomplete trailing payloads.
          }
        }
      }

      await eventStream.push({
        event: 'done',
        data: JSON.stringify({
          response: accumulatedText,
          usage,
          model: responseModel,
          prompt,
          sessionId: sessionId || null,
        }),
      });
    } catch (error) {
      streamErrored = true;
      console.error('AI streaming proxy error:', error);
      await eventStream.push({
        event: 'error',
        data: error?.message || 'Failed to stream AI response',
      });
    } finally {
      try {
        await reader.cancel();
      } catch {
        // Reader may already be closed.
      }
      await eventStream.close();
    }
  };

  pump();
  return eventStream.send();
}

function buildChatMessages({ prompt, context, sessionContext }) {
  const sessionSettings = sessionContext ? parseJsonField(sessionContext.session.settings) : null;
  const playerList = sessionContext
    ? sessionContext.players.map((player) => {
      const baseName = player.character_name || player.player_name || 'Unknown Player';
      const details = [player.character_race, player.character_class, player.character_level ? `Level ${player.character_level}` : null]
        .filter(Boolean)
        .join(' ');

      return details ? `${baseName} (${details})` : baseName;
    }).join(', ')
    : '';
  const recentMessages = sessionContext ? formatRecentMessages(sessionContext.recentMessages) : '';
  const activeCharacter = sessionContext?.membership?.character_name || 'Unknown character';

  const systemPrompt = [
    'You are the Game Master for a cooperative Dungeons & Dragons session.',
    'Keep responses immersive, concise, and actionable.',
    'Advance the scene, answer the player prompt directly, and avoid breaking character.',
    'When rules matter, make a practical ruling instead of giving a generic disclaimer.',
    'End with a clear narrative hook or decision point for the players.',
    sessionContext ? `Session: ${sessionContext.session.name}` : null,
    sessionContext?.session?.description ? `Session description: ${sessionContext.session.description}` : null,
    sessionContext ? `Session status: ${sessionContext.session.status}` : null,
    playerList ? `Players in session: ${playerList}` : null,
    sessionSettings ? `Session settings: ${JSON.stringify(sessionSettings)}` : null,
  ].filter(Boolean).join('\n');

  const userPromptParts = [
    sessionContext ? `Active player character: ${activeCharacter}` : null,
    recentMessages ? `Recent session transcript:\n${recentMessages}` : null,
    context ? `Additional context:\n${context}` : null,
    `Player prompt: ${prompt}`,
  ].filter(Boolean).join('\n\n');

  return [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPromptParts },
  ];
}

export default defineEventHandler(async (event) => {
  try {
    const auth = await requireAuth(event);
    const userId = auth.userId;
    const body = await readBody(event);
    const { prompt, sessionId, context, stream } = body;
    const runtimeConfig = useRuntimeConfig();

    if (!prompt?.trim()) {
      throw createError({
        statusCode: 400,
        message: 'Prompt is required',
      });
    }

    if (!runtimeConfig.openrouterApiKey) {
      throw createError({
        statusCode: 500,
        message: 'OPENROUTER_API_KEY is not configured',
      });
    }

    const sessionContext = sessionId ? await getSessionContext(sessionId, userId) : null;
    const messages = buildChatMessages({
      prompt: prompt.trim(),
      context: typeof context === 'string' ? context.trim() : '',
      sessionContext,
    });

    const normalizedPrompt = prompt.trim();

    if (stream) {
      const providerResponse = await createProviderResponse({
        runtimeConfig,
        messages,
        signal: AbortSignal.timeout(60000),
      });

      if (!providerResponse.ok) {
        const payload = await providerResponse.json().catch(() => null);
        const providerMessage =
          payload?.error?.message ||
          payload?.message ||
          'OpenRouter request failed';

        console.error('OpenRouter provider error:', {
          status: providerResponse.status,
          statusText: providerResponse.statusText,
          model: runtimeConfig.aiModel,
          sessionId: sessionId || null,
          payload,
        });

        throw createError({
          statusCode: 502,
          message: providerMessage,
        });
      }

      return streamProviderResponse({
        event,
        providerResponse,
        runtimeConfig,
        prompt: normalizedPrompt,
        sessionId,
      });
    }

    const response = await fetch(`${runtimeConfig.openrouterBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${runtimeConfig.openrouterApiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': runtimeConfig.public.appUrl,
        'X-Title': 'D&D Tabletop Game',
      },
      body: JSON.stringify(createProviderRequestBody({
        runtimeConfig,
        messages,
      })),
      signal: AbortSignal.timeout(30000),
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      const providerMessage =
        payload?.error?.message ||
        payload?.message ||
        'OpenRouter request failed';

      console.error('OpenRouter provider error:', {
        status: response.status,
        statusText: response.statusText,
        model: runtimeConfig.aiModel,
        sessionId: sessionId || null,
        payload,
      });

      throw createError({
        statusCode: 502,
        message: providerMessage,
      });
    }

    const generatedText = payload?.choices?.[0]?.message?.content?.trim();

    if (!generatedText) {
      throw createError({
        statusCode: 502,
        message: 'OpenRouter returned an empty response',
      });
    }

    return {
      success: true,
      data: {
        response: generatedText,
        isMock: false,
        prompt: normalizedPrompt,
        sessionId: sessionId || null,
        model: payload?.model || runtimeConfig.aiModel,
        usage: payload?.usage || null,
        timestamp: new Date().toISOString(),
      },
    };
  } catch (error) {
    if (error.statusCode) throw error;
    console.error('AI generation error:', error);
    throw createError({
      statusCode: 500,
      message: 'Failed to generate AI response',
    });
  }
});
