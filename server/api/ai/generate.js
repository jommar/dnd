import { randomUUID } from 'node:crypto';
import db from '~/lib/db.js';
import { createEventStream } from 'h3';
import { requireAuth } from '../../middleware/auth.js';
import { fetchOrderedMessages } from '~/lib/messages.js';

const encoder = new TextEncoder();
const AVAILABLE_DICE_OPTIONS = ['1d20', '2d6', '3d6', '4d6', '1d100', '1d12'];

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

function formatPromptSections(sections) {
  return sections
    .filter((section) => section.content)
    .map((section) => `${section.title}:\n${section.content}`)
    .join('\n\n');
}

function normalizeContentValue(value) {
  if (typeof value === 'string') {
    return value;
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === 'string') {
          return item;
        }

        if (item?.type === 'text' && typeof item.text === 'string') {
          return item.text;
        }

        if (typeof item?.content === 'string') {
          return item.content;
        }

        return '';
      })
      .join('');
  }

  return '';
}

function extractChunkText(chunk, accumulatedText) {
  const choice = chunk?.choices?.[0];

  const deltaContent = normalizeContentValue(choice?.delta?.content);
  if (deltaContent) {
    return deltaContent;
  }

  const deltaText = normalizeContentValue(choice?.delta?.text);
  if (deltaText) {
    return deltaText;
  }

  const messageContent = normalizeContentValue(choice?.message?.content);
  if (messageContent) {
    if (accumulatedText && messageContent.startsWith(accumulatedText)) {
      return messageContent.slice(accumulatedText.length);
    }
    return messageContent;
  }

  const choiceText = normalizeContentValue(choice?.text);
  if (choiceText) {
    if (accumulatedText && choiceText.startsWith(accumulatedText)) {
      return choiceText.slice(accumulatedText.length);
    }
    return choiceText;
  }

  return '';
}

function formatCharacterSummary(character) {
  if (!character) {
    return '';
  }

  const identity = [
    character.character_name || 'Unknown character',
    character.character_race,
    character.character_class,
    character.character_level ? `Level ${character.character_level}` : null,
  ].filter(Boolean).join(' ');

  const combatStats = [
    character.hit_points != null ? `HP ${character.hit_points}` : null,
    character.armor_class != null ? `AC ${character.armor_class}` : null,
    character.experience != null ? `EXP ${character.experience}%` : null,
  ].filter(Boolean).join(', ');

  const abilities = [
    ['STR', character.strength],
    ['DEX', character.dexterity],
    ['CON', character.constitution],
    ['INT', character.intelligence],
    ['WIS', character.wisdom],
    ['CHA', character.charisma],
  ]
    .filter(([, value]) => value != null)
    .map(([label, value]) => `${label} ${value}`)
    .join(', ');

  return [
    identity || null,
    combatStats ? `Combat: ${combatStats}` : null,
    abilities ? `Abilities: ${abilities}` : null,
  ].filter(Boolean).join(' | ');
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
    .select(
      'session_players.character_id',
      'characters.name as character_name',
      'characters.race as character_race',
      'characters.class as character_class',
      'characters.level as character_level',
      'characters.hit_points',
      'characters.armor_class',
      'characters.experience',
      'characters.strength',
      'characters.dexterity',
      'characters.constitution',
      'characters.intelligence',
      'characters.wisdom',
      'characters.charisma'
    )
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
      'characters.hit_points',
      'characters.armor_class',
      'characters.experience',
      'characters.strength',
      'characters.dexterity',
      'characters.constitution',
      'characters.intelligence',
      'characters.wisdom',
      'characters.charisma',
      'users.display_name as player_name'
    )
    .leftJoin('characters', 'session_players.character_id', 'characters.id')
    .leftJoin('users', 'session_players.user_id', 'users.id')
    .where('session_players.session_id', sessionId)
    .orderBy('session_players.joined_at', 'asc');

  const recentMessages = await fetchOrderedMessages(sessionId, {
    order: 'desc',
    limit: 20,
  });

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

async function createStreamingAiMessage({ sessionId, prompt }) {
  const messageId = randomUUID();
  await db('game_messages').insert({
    id: messageId,
    session_id: sessionId,
    sender_type: 'gm',
    sender_id: null,
    character_id: null,
    content: '...',
    message_type: 'gm_narrative',
    metadata: JSON.stringify({
      prompt,
      streamed: true,
      streaming: true,
    }),
  });
  return messageId;
}

async function updateStreamingAiMessage(messageId, { content, prompt, model, usage, streaming }) {
  if (!messageId) {
    return;
  }

  await db('game_messages')
    .where({ id: messageId })
    .update({
      content,
      metadata: JSON.stringify({
        prompt,
        streamed: true,
        streaming,
        model,
        usage,
      }),
    });
}

async function deleteStreamingAiMessage(messageId) {
  if (!messageId) {
    return;
  }

  await db('game_messages')
    .where({ id: messageId })
    .del();
}

function streamProviderResponse({ event, providerResponse, runtimeConfig, prompt, sessionId, streamingMessageId }) {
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

          const content = extractChunkText(chunk, accumulatedText);
          if (content) {
            accumulatedText += content;
            await updateStreamingAiMessage(streamingMessageId, {
              content: accumulatedText,
              prompt,
              model: responseModel,
              usage,
              streaming: true,
            });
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
            const content = extractChunkText(chunk, accumulatedText);
            if (content) {
              accumulatedText += content;
              await updateStreamingAiMessage(streamingMessageId, {
                content: accumulatedText,
                prompt,
                model: responseModel,
                usage,
                streaming: true,
              });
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

      await updateStreamingAiMessage(streamingMessageId, {
        content: accumulatedText || '...',
        prompt,
        model: responseModel,
        usage,
        streaming: false,
      });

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
      await deleteStreamingAiMessage(streamingMessageId).catch(() => {});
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
      return formatCharacterSummary(player) || player.player_name || 'Unknown Player';
    }).join(', ')
    : '';
  const recentMessages = sessionContext ? formatRecentMessages(sessionContext.recentMessages) : '';
  const activeCharacter = formatCharacterSummary(sessionContext?.membership) || 'Unknown character';
  const systemPrompt = formatPromptSections([
    {
      title: 'Role',
      content: 'You are the Game Master for a cooperative Dungeons & Dragons session. Stay in-world, move the fiction forward, and answer as a practical GM instead of a generic assistant.',
    },
    {
      title: 'Priority Rules',
      content: [
        '1. Preserve player agency. Do not decide what a player thinks, chooses, or says beyond what appears in the prompt.',
        '2. If the outcome of an action is uncertain, risky, contested, or dramatically important, do not resolve it immediately. Ask for a roll first.',
        '3. If no roll is needed, narrate the immediate outcome clearly and concisely.',
        '4. End with a clear next decision point, consequence, or prompt for action.',
      ].join('\n'),
    },
    {
      title: 'Roll Handling',
      content: [
        'Use short roll calls such as "Roll 1d20 for Stealth", "Roll 2d6 for damage", or "Roll 1d100 for chaos".',
        'Do not invent, simulate, or assume the roll result unless the transcript already contains it.',
        'After asking for a roll, stop at the setup and wait for the player response instead of narrating the final success or failure.',
        `Only ask for these visible quick-roll options unless the app explicitly adds more: ${AVAILABLE_DICE_OPTIONS.join(', ')}.`,
        'Do not ask for dice that are not visibly available in the current roller buttons.',
        'When asking for a roll, include one visible quick-roll option verbatim in the first line so the UI can trigger it directly.',
      ].join('\n'),
    },
    {
      title: 'Response Format',
      content: [
        'Always begin the first line of your response with exactly one of these markers:',
        'ROLL REQUIRED: <short roll instruction>',
        'NO ROLL: <short outcome summary>',
        'If you use ROLL REQUIRED, the first line must name exactly one visible quick-roll option such as 1d20 or 2d6.',
        'If a roll is required, the rest of the response should briefly explain the situation and then stop for the player result.',
        'If no roll is required, the rest of the response should narrate the immediate outcome and end with the next choice or hook.',
        'Do not omit the marker and do not use any other prefix.',
      ].join('\n'),
    },
    {
      title: 'Mechanical Guardrails',
      content: [
        'When rules matter, make a sensible ruling and keep the game moving.',
        'Do not change HP, AC, stats, inventory, conditions, or resources as if the database is already updated.',
        'Experience values in character context are percentages from 0 to 100, not raw XP totals.',
        'If players earn progress, describe it in percentage terms such as "gain 5% experience".',
      ].join('\n'),
    },
    {
      title: 'Style',
      content: [
        'Be immersive, concise, and actionable.',
        'Prefer 1 to 3 short paragraphs unless the situation truly needs more.',
        'Do not use Markdown formatting such as numbered lists, bullet lists, bold markers, italics markers, or headings.',
        'Write in plain chat-ready text only.',
        'Avoid disclaimers, meta commentary, or explaining that you are an AI.',
      ].join('\n'),
    },
    {
      title: 'Session Context',
      content: [
        sessionContext ? `Session: ${sessionContext.session.name}` : null,
        sessionContext?.session?.description ? `Description: ${sessionContext.session.description}` : null,
        sessionContext ? `Status: ${sessionContext.session.status}` : null,
        playerList ? `Players: ${playerList}` : null,
        sessionSettings ? `Settings: ${JSON.stringify(sessionSettings)}` : null,
      ].filter(Boolean).join('\n'),
    },
  ]);

  const userPromptParts = formatPromptSections([
    {
      title: 'Active Character',
      content: sessionContext ? activeCharacter : null,
    },
    {
      title: 'Recent Transcript',
      content: recentMessages || null,
    },
    {
      title: 'Additional Context',
      content: context || null,
    },
    {
      title: 'Player Prompt',
      content: prompt,
    },
    {
      title: 'Reminder',
      content: 'Return a response that starts with either "ROLL REQUIRED:" or "NO ROLL:".',
    },
  ]);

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
      const streamingMessageId = sessionId
        ? await createStreamingAiMessage({
          sessionId,
          prompt: normalizedPrompt,
        })
        : null;
      const providerResponse = await createProviderResponse({
        runtimeConfig,
        messages,
        signal: AbortSignal.timeout(60000),
      });

      if (!providerResponse.ok) {
        const payload = await providerResponse.json().catch(() => null);
        await deleteStreamingAiMessage(streamingMessageId).catch(() => {});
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
        streamingMessageId,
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
