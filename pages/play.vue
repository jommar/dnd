<template>
  <div class="max-w-6xl mx-auto">
    <PlayCharacterEditModal
      :open="characterEditMode"
      :saving="savingCharacter"
      :character="selectedCharacter"
      :attributes="attributes"
      :race-options="raceOptions"
      :class-options="classOptions"
      @cancel="cancelCharacterEdits"
      @save="saveCharacterEdits"
    />

    <div class="flex justify-between items-center mb-8">
      <h1 class="text-3xl font-bold text-yellow-400">Game Session</h1>
      <div class="flex space-x-2">
        <button
          class="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded transition"
          @click="toggleChat"
        >
          {{ showChat ? "Hide Chat" : "Show Chat" }}
        </button>
        <button
          class="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded transition"
          @click="toggleCharacters"
        >
          {{ showCharacters ? "Hide Characters" : "Show Characters" }}
        </button>
      </div>
    </div>

    <div class="bg-gray-800 rounded-xl p-4 mb-6">
      <div class="flex justify-between items-center">
        <div>
          <h2 class="text-xl font-bold text-white">
            {{ session.name || "Demo Session" }}
          </h2>
          <p class="text-gray-300">
            {{ session.description || "Welcome to the game!" }}
          </p>
        </div>
        <div class="text-right">
          <div class="text-sm text-gray-400">
            Status:
            <span
              :class="{
                'px-2 py-1 rounded text-xs': true,
                'bg-yellow-900 text-yellow-200': session.status === 'pending',
                'bg-green-900 text-green-200': session.status === 'active',
                'bg-blue-900 text-blue-200': session.status === 'paused',
                'bg-gray-900 text-gray-200': session.status === 'completed',
              }"
            >
              {{ session.status || "active" }}
            </span>
          </div>
          <div class="text-sm text-gray-400 mt-1">
            Players: {{ session.playerCount || 1 }}/{{
              session.maxPlayers || 5
            }}
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="showJoinWarning"
      class="mb-6 rounded-xl border border-amber-700 bg-amber-900/40 px-4 py-4 text-amber-100"
    >
      You are viewing this session but have not joined it yet. Join the session
      from the Sessions page before using chat, dice rolls, or player actions.
      <div class="mt-3 flex flex-wrap gap-3">
        <button
          :disabled="joiningSession || !selectedCharacterId"
          :class="[
            'rounded px-4 py-2 text-sm font-medium text-white transition',
            joiningSession || !selectedCharacterId
              ? 'bg-amber-900/50 cursor-not-allowed text-amber-200'
              : 'bg-amber-700 hover:bg-amber-600',
          ]"
          @click="joinCurrentSession"
        >
          {{ joiningSession ? "Joining..." : "Join This Session" }}
        </button>
        <NuxtLink
          to="/sessions"
          class="inline-block rounded bg-amber-700 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600 transition"
        >
          Go To Sessions
        </NuxtLink>
      </div>
      <p v-if="!selectedCharacterId" class="mt-3 text-sm text-amber-200">
        Select or create a character first so you can join this session.
      </p>
    </div>

    <div class="grid lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-6">
        <PlayGameChatPanel
          v-if="showChat"
          :session="session"
          :messages="chatMessages"
          :can-participate-in-session="canParticipateInSession"
          :can-trigger-ai="canTriggerAi"
          :ai-configured="aiConfigured"
          :has-pending-player-messages="hasPendingPlayerMessages"
          :is-chat-busy="isChatBusy"
          :deleting-message-id="deletingMessageId"
          :rolling-message-id="rollingMessageId"
          :selecting-option-message-id="selectingOptionMessageId"
          :on-send-message="sendChatMessage"
          :on-trigger-ai="askAI"
          :on-delete-message="deleteMessage"
          :on-execute-suggested-roll="executeSuggestedRoll"
          :on-choose-ai-option="chooseAiOption"
        />

        <div class="bg-gray-800 rounded-xl p-6">
          <h3 class="text-xl font-bold text-white mb-4">Game Scene</h3>
          <div
            class="bg-gray-900 rounded-lg p-6 min-h-[240px] flex items-center justify-center"
          >
            <div class="text-center">
              <div class="text-6xl mb-4">🏰</div>
              <p class="text-gray-300 mb-4">
                You stand before the ancient gates of Castle Ravenloft. The moon
                casts eerie shadows across the courtyard.
              </p>
              <p class="text-yellow-400 italic">
                "The wind whispers warnings in a language you don't understand.
                What do you do?"
              </p>
            </div>
          </div>
        </div>
      </div>

      <div class="space-y-6">
        <PlayCharacterPanel
          v-if="showCharacters"
          :selected-character="selectedCharacter"
          :selected-character-id="selectedCharacterId"
          :characters="characters"
          :attributes="attributes"
          :disabled="characterEditMode || savingCharacter"
          @edit="startCharacterEditing"
          @update:selected-character-id="selectedCharacterId = $event"
        />

        <div
          :class="[
            'bg-gray-800 rounded-xl p-6',
            !canParticipateInSession ? 'opacity-60' : '',
          ]"
        >
          <h3 class="text-xl font-bold text-white mb-4">Dice Roller</h3>
          <div
            v-if="!canParticipateInSession"
            class="mb-4 rounded border border-amber-700 bg-amber-900/40 px-4 py-3 text-sm text-amber-200"
          >
            Join the session before rolling dice for this game.
          </div>
          <DiceRoller
            v-else
            :session-id="sessionId"
            :character-id="selectedCharacterId"
          />
        </div>

        <div class="bg-gray-800 rounded-xl p-6">
          <h3 class="text-xl font-bold text-white mb-4">Actions</h3>
          <div
            v-if="!aiConfigured"
            class="mb-4 rounded border border-amber-700 bg-amber-900/40 px-4 py-3 text-sm text-amber-200"
          >
            AI Game Master is not configured. Set `OPENROUTER_API_KEY` in `.env`
            and restart the app.
          </div>
          <div class="grid grid-cols-2 gap-2">
            <button
              :disabled="!canParticipateInSession"
              class="p-3 bg-gray-700 hover:bg-gray-600 rounded transition"
              @click="performAction('move')"
            >
              <div class="text-center">
                <div class="text-2xl mb-1">🚶</div>
                <div class="text-sm text-gray-300">Move</div>
              </div>
            </button>
            <button
              :disabled="!canParticipateInSession"
              class="p-3 bg-gray-700 hover:bg-gray-600 rounded transition"
              @click="performAction('attack')"
            >
              <div class="text-center">
                <div class="text-2xl mb-1">⚔️</div>
                <div class="text-sm text-gray-300">Attack</div>
              </div>
            </button>
            <button
              :disabled="!canParticipateInSession"
              class="p-3 bg-gray-700 hover:bg-gray-600 rounded transition"
              @click="performAction('cast')"
            >
              <div class="text-center">
                <div class="text-2xl mb-1">✨</div>
                <div class="text-sm text-gray-300">Cast</div>
              </div>
            </button>
            <button
              :disabled="!canParticipateInSession"
              class="p-3 bg-gray-700 hover:bg-gray-600 rounded transition"
              @click="performAction('interact')"
            >
              <div class="text-center">
                <div class="text-2xl mb-1">🤝</div>
                <div class="text-sm text-gray-300">Interact</div>
              </div>
            </button>
            <button
              :disabled="!aiConfigured || !canTriggerAi || isChatBusy"
              :class="[
                'p-3 rounded transition col-span-2',
                aiConfigured && canTriggerAi && !isChatBusy
                  ? 'bg-gray-700/60 text-gray-300'
                  : 'bg-gray-700/50 text-gray-500 cursor-not-allowed',
              ]"
            >
              <div class="text-center">
                <div class="text-2xl mb-1">🤖</div>
                <div class="text-sm text-gray-300">
                  {{
                    canTriggerAi
                      ? "Use the Trigger AI button in chat to respond to the full conversation."
                      : "GM Only: Trigger AI"
                  }}
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import DiceRoller from "../components/DiceRoller.vue";
import PlayCharacterEditModal from "../components/play/CharacterEditModal.vue";
import PlayCharacterPanel from "../components/play/CharacterPanel.vue";
import PlayGameChatPanel from "../components/play/GameChatPanel.vue";

const route = useRoute();
const runtimeConfig = useRuntimeConfig();
const showChat = ref(true);
const showCharacters = ref(true);
const selectedCharacterId = ref("");
const characters = ref([]);
const selectedCharacter = ref(null);
const characterEditMode = ref(false);
const savingCharacter = ref(false);
const messageRefreshHandle = ref(null);
const sendingMessage = ref(false);
const aiStreaming = ref(false);
const deletingMessageId = ref("");
const rollingMessageId = ref("");
const selectingOptionMessageId = ref("");
const joiningSession = ref(false);
const sessionAccessChecked = ref(false);
const attemptedStoredJoin = ref(false);
const sessionId = computed(() => {
  const value = route.query.session;
  return typeof value === "string" ? value : "";
});
const aiConfigured = computed(() => Boolean(runtimeConfig.public.aiConfigured));
const canParticipateInSession = computed(() =>
  Boolean(session.value.isPlayer || session.value.isGameMaster),
);
const canTriggerAi = computed(() => Boolean(session.value.isGameMaster));
const isChatBusy = computed(() =>
  Boolean(sendingMessage.value || aiStreaming.value),
);
const hasPendingPlayerMessages = computed(() => {
  for (let index = chatMessages.value.length - 1; index >= 0; index -= 1) {
    const message = chatMessages.value[index];

    if (message.senderType === "gm" || message.messageType === "gm_narrative") {
      return false;
    }

    if (
      message.senderType === "player" &&
      (message.messageType === "chat" ||
        message.messageType === "action" ||
        message.messageType === "dice_roll")
    ) {
      return true;
    }
  }

  return false;
});
const hasStreamingAiMessage = computed(() =>
  chatMessages.value.some((message) => message.metadata?.streaming),
);
const showJoinWarning = computed(
  () =>
    Boolean(sessionId.value) &&
    sessionAccessChecked.value &&
    !canParticipateInSession.value,
);

const attributes = [
  "strength",
  "dexterity",
  "constitution",
  "intelligence",
  "wisdom",
  "charisma",
];

const session = ref({
  name: "Castle Ravenloft Adventure",
  description: "A spooky adventure in the lands of Barovia",
  status: "active",
  playerCount: 3,
  maxPlayers: 5,
  membershipCharacterId: null,
  isPlayer: false,
  isGameMaster: false,
});

const chatMessages = ref([]);
const JOINED_SESSIONS_KEY = "dnd_joined_sessions";
const raceOptions = [
  "Human",
  "Elf",
  "Dwarf",
  "Halfling",
  "Orc",
  "Gnome",
  "Half-Elf",
  "Half-Orc",
  "Tiefling",
  "Dragonborn",
];
const classOptions = [
  "Fighter",
  "Warrior",
  "Wizard",
  "Rogue",
  "Cleric",
  "Bard",
  "Monk",
  "Paladin",
  "Sorcerer",
  "Warlock",
];

function getStoredJoinedSessions() {
  try {
    return JSON.parse(localStorage.getItem(JOINED_SESSIONS_KEY) || "{}");
  } catch {
    return {};
  }
}

function getStoredJoinedCharacterId(targetSessionId) {
  if (!import.meta.client || !targetSessionId) return "";
  const joinedSessions = getStoredJoinedSessions();
  return joinedSessions[targetSessionId] || "";
}

function storeJoinedCharacterId(targetSessionId, characterId) {
  if (!import.meta.client || !targetSessionId || !characterId) return;
  const joinedSessions = getStoredJoinedSessions();
  joinedSessions[targetSessionId] = characterId;
  localStorage.setItem(JOINED_SESSIONS_KEY, JSON.stringify(joinedSessions));
}

function startMessageRefresh() {
  if (messageRefreshHandle.value) {
    window.clearInterval(messageRefreshHandle.value);
  }

  if (sessionId.value && canParticipateInSession.value) {
    messageRefreshHandle.value = window.setInterval(
      () => {
        loadMessages(false);
      },
      aiStreaming.value || hasStreamingAiMessage.value ? 500 : 3000,
    );
  }
}

function stopMessageRefresh() {
  if (messageRefreshHandle.value) {
    window.clearInterval(messageRefreshHandle.value);
    messageRefreshHandle.value = null;
  }
}

onMounted(async () => {
  await Promise.all([loadCharacters(), loadSession()]);

  if (!canParticipateInSession.value) {
    const storedCharacterId = getStoredJoinedCharacterId(sessionId.value);
    if (storedCharacterId && !attemptedStoredJoin.value) {
      attemptedStoredJoin.value = true;
      if (
        characters.value.some((character) => character.id === storedCharacterId)
      ) {
        selectedCharacterId.value = storedCharacterId;
      }
      await joinCurrentSession(true);
    }
  }

  if (canParticipateInSession.value) {
    await loadMessages(true);
  }

  startMessageRefresh();
});

onBeforeUnmount(() => {
  stopMessageRefresh();
});

watch(
  [aiStreaming, hasStreamingAiMessage, canParticipateInSession, sessionId],
  () => {
    if (sessionId.value && canParticipateInSession.value) {
      startMessageRefresh();
    } else {
      stopMessageRefresh();
    }
  },
);

async function loadCharacters() {
  try {
    const data = await $fetch("/api/characters");
    characters.value = data.data || [];
    applyPreferredCharacterSelection();
  } catch (error) {
    console.error("Failed to load characters:", error);
  }
}

async function loadSession() {
  if (!sessionId.value) {
    sessionAccessChecked.value = true;
    return;
  }

  try {
    const response = await $fetch(`/api/sessions/${sessionId.value}`);
    session.value = response.data;
    applyPreferredCharacterSelection();
  } catch (error) {
    console.error("Failed to load session:", error);
    chatMessages.value.unshift({
      id: Date.now(),
      sender: "System",
      text: "Unable to load the selected session. Using demo session details instead.",
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    });
  } finally {
    sessionAccessChecked.value = true;
  }
}

async function loadMessages() {
  if (!sessionId.value || !canParticipateInSession.value) {
    chatMessages.value = [];
    return;
  }

  try {
    const response = await $fetch(`/api/sessions/${sessionId.value}/messages`);
    const newMessages = response.data || [];
    const filteredNewMessages = aiStreaming.value
      ? newMessages.filter(
          (message) => !(isAiMessage(message) && isStreamingAiMessage(message)),
        )
      : newMessages;
    const mergedMessages = [];
    const seenIds = new Set();

    for (const newMessage of filteredNewMessages) {
      if (newMessage.id && !seenIds.has(newMessage.id)) {
        mergedMessages.push(newMessage);
        seenIds.add(newMessage.id);
      }
    }

    for (const existingMessage of chatMessages.value) {
      if (existingMessage.id && !seenIds.has(existingMessage.id)) {
        mergedMessages.push(existingMessage);
        seenIds.add(existingMessage.id);
      }
    }

    mergedMessages.sort((a, b) => {
      if (a.sequenceId !== undefined && b.sequenceId !== undefined) {
        return a.sequenceId - b.sequenceId;
      }
      if (a.createdAt && b.createdAt) {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }
      if (a.id && b.id) {
        return a.id.localeCompare(b.id);
      }
      return 0;
    });

    chatMessages.value = mergedMessages;
  } catch (error) {
    console.error("Failed to load messages:", error);
  }
}

async function joinCurrentSession(silent = false) {
  if (!sessionId.value) return;

  if (!selectedCharacterId.value) {
    if (!silent) {
      alert("Select or create a character before joining this session.");
    }
    return;
  }

  try {
    joiningSession.value = true;
    const response = await $fetch(`/api/sessions/${sessionId.value}/join`, {
      method: "POST",
      body: {
        characterId: selectedCharacterId.value,
      },
    });

    session.value = {
      ...session.value,
      isPlayer: true,
      membershipCharacterId:
        response.data?.characterId || selectedCharacterId.value,
      membershipCharacterName:
        selectedCharacter.value?.name ||
        session.value.membershipCharacterName ||
        null,
      playerCount: response.data?.playerCount ?? session.value.playerCount,
    };
    sessionAccessChecked.value = true;
    storeJoinedCharacterId(
      sessionId.value,
      session.value.membershipCharacterId || selectedCharacterId.value,
    );
    applyPreferredCharacterSelection();

    await loadMessages(true);
    startMessageRefresh();
  } catch (error) {
    console.error("Failed to join session from play screen:", error);
    if (!silent) {
      alert(error.data?.message || error.message || "Failed to join session");
    }
  } finally {
    joiningSession.value = false;
  }
}

function applyPreferredCharacterSelection() {
  if (characters.value.length === 0) {
    selectedCharacter.value = null;
    selectedCharacterId.value = "";
    characterEditMode.value = false;
    return;
  }

  const membershipCharacterId = session.value.membershipCharacterId;
  const preferredCharacter =
    (membershipCharacterId &&
      characters.value.find(
        (character) => character.id === membershipCharacterId,
      )) ||
    characters.value.find(
      (character) => character.id === selectedCharacterId.value,
    ) ||
    characters.value[0];

  selectedCharacterId.value = preferredCharacter?.id || "";
  selectedCharacter.value = preferredCharacter || null;
}

watch(selectedCharacterId, (newId) => {
  selectedCharacter.value =
    characters.value.find((character) => character.id === newId) || null;
});

function startCharacterEditing() {
  if (!selectedCharacter.value) return;
  characterEditMode.value = true;
}

function cancelCharacterEdits() {
  characterEditMode.value = false;
}

async function saveCharacterEdits(updatedForm) {
  if (!selectedCharacter.value?.id) return;

  try {
    savingCharacter.value = true;
    const response = await $fetch(
      `/api/characters/${selectedCharacter.value.id}`,
      {
        method: "PUT",
        body: updatedForm,
      },
    );

    const updatedCharacter = response.data;
    characters.value = characters.value.map((character) =>
      character.id === updatedCharacter.id ? updatedCharacter : character,
    );
    selectedCharacter.value = updatedCharacter;
    characterEditMode.value = false;
  } catch (error) {
    console.error("Failed to save character from play screen:", error);
    alert(error.data?.message || error.message || "Failed to save character");
  } finally {
    savingCharacter.value = false;
  }
}

async function deleteMessage(message) {
  if (!message?.id || deletingMessageId.value) return;

  try {
    deletingMessageId.value = message.id;
    await $fetch(`/api/sessions/${sessionId.value}/messages`, {
      method: "DELETE",
      body: {
        messageId: message.id,
      },
    });
    chatMessages.value = chatMessages.value.filter(
      (existingMessage) => existingMessage.id !== message.id,
    );
  } catch (error) {
    console.error("Failed to delete message:", error);
    alert(error.data?.message || error.message || "Failed to delete message");
  } finally {
    deletingMessageId.value = "";
  }
}

function getPlayerSenderName() {
  return selectedCharacter.value?.name?.trim() || "You";
}

function isAiMessage(message) {
  return (
    message.senderType === "gm" ||
    message.messageType === "gm_narrative" ||
    message.sender === "AI Game Master"
  );
}

function isStreamingAiMessage(message) {
  return Boolean(message.metadata?.streaming);
}

function parseAiDirective(text) {
  if (typeof text !== "string") return null;

  const normalized = text.trim();
  if (!normalized) return null;

  const rollMatch = normalized.match(/^ROLL REQUIRED:\s*(.+)$/is);
  if (rollMatch) {
    const remainder = rollMatch[1].trim();
    const [summaryLine] = remainder.split("\n");
    return {
      summary: summaryLine.trim(),
      notation:
        ["1d20", "2d6", "3d6", "4d6", "1d100", "1d12"].find((option) =>
          new RegExp(`\\b${option}\\b`, "i").test(summaryLine),
        ) || "",
    };
  }

  return null;
}

function getStructuredDirective(message) {
  const structured = message.metadata?.structured;
  if (!structured?.needsRoll) return null;

  return {
    summary: structured.rollInstruction || "",
    notation:
      ["1d20", "2d6", "3d6", "4d6", "1d100", "1d12"].find((option) =>
        structured.rollInstruction?.includes(option),
      ) || "",
  };
}

function getAiDirective(message) {
  if (!isAiMessage(message)) return null;
  return getStructuredDirective(message) || parseAiDirective(message.text);
}

function parseSseChunk(rawEvent) {
  const lines = rawEvent.split(/\r?\n/);
  let event = "message";
  const dataLines = [];

  for (const line of lines) {
    if (!line || line.startsWith(":")) continue;

    if (line.startsWith("event:")) {
      event = line.slice(6).trim();
      continue;
    }

    if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trimStart());
    }
  }

  const data = dataLines.join("\n");
  let parsedData = data;

  if (data) {
    try {
      parsedData = JSON.parse(data);
    } catch {
      parsedData = data;
    }
  }

  return {
    event,
    data: parsedData || null,
  };
}

function splitSseBuffer(buffer) {
  const events = [];
  let remaining = buffer;

  while (true) {
    const match = remaining.match(/\r?\n\r?\n/);

    if (!match || match.index == null) {
      break;
    }

    events.push(remaining.slice(0, match.index));
    remaining = remaining.slice(match.index + match[0].length);
  }

  return {
    events,
    remaining,
  };
}

async function postMessage(payload) {
  if (!sessionId.value) {
    throw new Error("Session ID required for multiplayer chat");
  }

  const response = await $fetch(`/api/sessions/${sessionId.value}/messages`, {
    method: "POST",
    body: payload,
  });

  const message = response.data;
  if (
    !chatMessages.value.some(
      (existingMessage) => existingMessage.id === message.id,
    )
  ) {
    chatMessages.value.push(message);
  }

  return message;
}

async function executeSuggestedRoll(message) {
  const directive = getAiDirective(message);
  if (
    !directive?.notation ||
    rollingMessageId.value ||
    !canParticipateInSession.value
  ) {
    return;
  }

  try {
    rollingMessageId.value = message.id;
    const rollResponse = await $fetch("/api/gameplay/roll", {
      method: "POST",
      body: {
        notation: directive.notation,
        sessionId: sessionId.value || undefined,
        characterId: selectedCharacterId.value || undefined,
        reason: directive.summary,
      },
    });

    const roll = rollResponse.data;
    const rollDetails = [
      `${getPlayerSenderName()} rolls ${roll.notation}`,
      `for ${directive.summary}.`,
      `Result: ${roll.total}`,
      `([${roll.results.join(", ")}${roll.modifier ? `${roll.modifier > 0 ? " +" : " "}${roll.modifier}` : ""}]).`,
    ].join(" ");

    await postMessage({
      content: rollDetails,
      messageType: "dice_roll",
      senderType: "player",
      characterId: selectedCharacterId.value || undefined,
      metadata: {
        notation: roll.notation,
        total: roll.total,
        results: roll.results,
        modifier: roll.modifier,
        reason: directive.summary,
        sourceMessageId: message.id,
      },
    });
  } catch (error) {
    console.error("Failed to execute suggested roll:", error);
    alert(error.data?.message || error.message || "Failed to roll dice");
  } finally {
    rollingMessageId.value = "";
  }
}

async function chooseAiOption(message, option) {
  if (
    !option?.text ||
    selectingOptionMessageId.value ||
    !canParticipateInSession.value
  ) {
    return;
  }

  try {
    selectingOptionMessageId.value = message.id;
    await postMessage({
      content: option.text,
      messageType: "chat",
      senderType: "player",
      characterId: selectedCharacterId.value || undefined,
      metadata: {
        sourceMessageId: message.id,
      },
    });
  } catch (error) {
    console.error("Failed to post AI option:", error);
    alert(
      error.data?.message ||
        error.message ||
        "Failed to send the chosen option",
    );
  } finally {
    selectingOptionMessageId.value = "";
  }
}

async function streamAiResponse(playerPrompt) {
  aiStreaming.value = true;
  startMessageRefresh();

  const streamingMessageId = `streaming-${Date.now()}`;
  const streamingMessage = {
    id: streamingMessageId,
    sessionId: sessionId.value,
    senderType: "gm",
    senderId: null,
    characterId: null,
    sender: "AI Game Master",
    text: "...",
    messageType: "gm_narrative",
    metadata: {
      streaming: true,
      prompt: playerPrompt,
    },
    createdAt: new Date().toISOString(),
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    canDelete: false,
  };

  if (
    !chatMessages.value.some((message) => message.id === streamingMessageId)
  ) {
    chatMessages.value.push(streamingMessage);
  }

  const response = await fetch("/api/ai/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt: playerPrompt,
      sessionId: sessionId.value || undefined,
      stream: true,
    }),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    chatMessages.value = chatMessages.value.filter(
      (message) => message.id !== streamingMessageId,
    );
    throw new Error(
      payload?.message ||
        payload?.statusText ||
        "AI Game Master is currently unavailable.",
    );
  }

  if (!response.body) {
    chatMessages.value = chatMessages.value.filter(
      (message) => message.id !== streamingMessageId,
    );
    throw new Error("Streaming response is not available in this browser.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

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
        const parsed = parseSseChunk(rawEvent);

        if (!parsed.data) continue;

        if (parsed.event === "token") {
          const streamingMessageIndex = chatMessages.value.findIndex(
            (message) => message.id === streamingMessageId,
          );
          if (streamingMessageIndex !== -1) {
            const currentText =
              chatMessages.value[streamingMessageIndex].text || "";
            chatMessages.value[streamingMessageIndex].text =
              `${currentText} ${parsed.data}`;
          }
          await loadMessages(false);
          continue;
        }

        if (parsed.event === "done") {
          chatMessages.value = chatMessages.value.filter(
            (message) => message.id !== streamingMessageId,
          );
          await loadMessages(false);
          continue;
        }

        if (parsed.event === "error") {
          chatMessages.value = chatMessages.value.filter(
            (message) => message.id !== streamingMessageId,
          );
          throw new Error(
            typeof parsed.data === "string"
              ? parsed.data
              : parsed.data.message ||
                  "AI Game Master is currently unavailable.",
          );
        }
      }
    }

    buffer += decoder.decode();
    await loadMessages(false);
  } catch (error) {
    chatMessages.value = chatMessages.value.filter(
      (message) => message.id !== streamingMessageId,
    );
    throw error;
  } finally {
    try {
      await reader.cancel();
    } catch {
      // Reader may already be closed.
    }
    aiStreaming.value = false;
    startMessageRefresh();
  }
}

async function requestAiResponse(
  playerPrompt,
  { postPlayerPrompt = false } = {},
) {
  if (!canParticipateInSession.value) {
    alert("Join the session before asking the AI Game Master.");
    return false;
  }

  if (!canTriggerAi.value) {
    alert("Only the session game master can trigger the AI Game Master.");
    return false;
  }

  if (!hasPendingPlayerMessages.value) {
    alert(
      "Wait for at least one player message before triggering the AI Game Master.",
    );
    return false;
  }

  if (!aiConfigured.value) {
    alert(
      "AI Game Master is not configured. Set OPENROUTER_API_KEY in .env and restart the app.",
    );
    return false;
  }

  const normalizedPrompt =
    playerPrompt.trim() || "What happens next in our adventure?";

  if (postPlayerPrompt && playerPrompt.trim()) {
    await postMessage({
      content: normalizedPrompt,
      messageType: "chat",
      senderType: "player",
      characterId: selectedCharacterId.value || undefined,
    });
  }

  await streamAiResponse(normalizedPrompt);
  return true;
}

async function sendChatMessage(messageText) {
  if (!canParticipateInSession.value) {
    alert("Join the session before sending messages.");
    return false;
  }

  if (!messageText.trim() || isChatBusy.value) return false;

  try {
    sendingMessage.value = true;
    await postMessage({
      content: messageText.trim(),
      messageType: "chat",
      senderType: "player",
      characterId: selectedCharacterId.value || undefined,
    });
    return true;
  } catch (error) {
    console.error("Failed to send chat message:", error);
    alert(error.data?.message || error.message || "Failed to send message");
    return false;
  } finally {
    sendingMessage.value = false;
  }
}

async function performAction(action) {
  if (!canParticipateInSession.value) {
    alert("Join the session before performing actions.");
    return;
  }

  const actions = {
    move: "You move carefully forward.",
    attack: "You prepare an attack stance.",
    cast: "You begin casting a spell.",
    interact: "You examine your surroundings.",
  };

  const message = actions[action] || "You perform an action.";

  try {
    await postMessage({
      content: message,
      messageType: "action",
      senderType: "player",
      characterId: selectedCharacterId.value || undefined,
      metadata: {
        action,
        actor: getPlayerSenderName(),
      },
    });
  } catch (error) {
    console.error("Failed to send action:", error);
    alert(error.data?.message || error.message || "Failed to perform action");
  }
}

async function askAI(draftMessage = "") {
  try {
    sendingMessage.value = true;
    return await requestAiResponse(draftMessage, {
      postPlayerPrompt: Boolean(draftMessage.trim()),
    });
  } catch (error) {
    console.error("AI request failed:", error);
    alert(error.data?.message || "AI Game Master is currently unavailable.");
    return false;
  } finally {
    sendingMessage.value = false;
  }
}

function toggleChat() {
  showChat.value = !showChat.value;
}

function toggleCharacters() {
  showCharacters.value = !showCharacters.value;
}
</script>
