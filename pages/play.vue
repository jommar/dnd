<template>
  <div class="max-w-6xl mx-auto">
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-3xl font-bold text-yellow-400">Game Session</h1>
      <div class="flex space-x-2">
        <button @click="toggleChat" class="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded transition">
          {{ showChat ? 'Hide Chat' : 'Show Chat' }}
        </button>
        <button @click="toggleCharacters" class="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded transition">
          {{ showCharacters ? 'Hide Characters' : 'Show Characters' }}
        </button>
      </div>
    </div>
    
    <!-- Session info banner -->
    <div class="bg-gray-800 rounded-xl p-4 mb-6">
      <div class="flex justify-between items-center">
        <div>
          <h2 class="text-xl font-bold text-white">{{ session.name || 'Demo Session' }}</h2>
          <p class="text-gray-300">{{ session.description || 'Welcome to the game!' }}</p>
        </div>
        <div class="text-right">
          <div class="text-sm text-gray-400">Status: 
            <span :class="{
              'px-2 py-1 rounded text-xs': true,
              'bg-yellow-900 text-yellow-200': session.status === 'pending',
              'bg-green-900 text-green-200': session.status === 'active',
              'bg-blue-900 text-blue-200': session.status === 'paused',
              'bg-gray-900 text-gray-200': session.status === 'completed',
            }">
              {{ session.status || 'active' }}
            </span>
          </div>
          <div class="text-sm text-gray-400 mt-1">Players: {{ session.playerCount || 1 }}/{{ session.maxPlayers || 5 }}</div>
        </div>
      </div>
    </div>

    <div
      v-if="showJoinWarning"
      class="mb-6 rounded-xl border border-amber-700 bg-amber-900/40 px-4 py-4 text-amber-100"
    >
      You are viewing this session but have not joined it yet. Join the session from the Sessions page before using chat, dice rolls, or player actions.
      <div class="mt-3 flex flex-wrap gap-3">
        <button
          @click="joinCurrentSession"
          :disabled="joiningSession || !selectedCharacterId"
          :class="[
            'rounded px-4 py-2 text-sm font-medium text-white transition',
            joiningSession || !selectedCharacterId
              ? 'bg-amber-900/50 cursor-not-allowed text-amber-200'
              : 'bg-amber-700 hover:bg-amber-600'
          ]"
        >
          {{ joiningSession ? 'Joining...' : 'Join This Session' }}
        </button>
        <NuxtLink to="/sessions" class="inline-block rounded bg-amber-700 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600 transition">
          Go To Sessions
        </NuxtLink>
      </div>
      <p v-if="!selectedCharacterId" class="mt-3 text-sm text-amber-200">
        Select or create a character first so you can join this session.
      </p>
    </div>
    
    <div class="grid lg:grid-cols-3 gap-6">
      <!-- Main game area -->
      <div class="lg:col-span-2">
        <!-- Game map/description area -->
        <div class="bg-gray-800 rounded-xl p-6 mb-6">
          <h3 class="text-xl font-bold text-white mb-4">Game Scene</h3>
          <div class="bg-gray-900 rounded-lg p-6 min-h-[300px] flex items-center justify-center">
            <div class="text-center">
              <div class="text-6xl mb-4">🏰</div>
              <p class="text-gray-300 mb-4">You stand before the ancient gates of Castle Ravenloft. The moon casts eerie shadows across the courtyard.</p>
              <p class="text-yellow-400 italic">"The wind whispers warnings in a language you don't understand. What do you do?"</p>
            </div>
          </div>
        </div>
        
        <!-- Dice roller -->
        <div :class="['bg-gray-800 rounded-xl p-6', !canParticipateInSession ? 'opacity-60' : '']">
          <h3 class="text-xl font-bold text-white mb-4">Dice Roller</h3>
          <div v-if="!canParticipateInSession" class="mb-4 rounded border border-amber-700 bg-amber-900/40 px-4 py-3 text-sm text-amber-200">
            Join the session before rolling dice for this game.
          </div>
          <DiceRoller v-else :session-id="sessionId" :character-id="selectedCharacterId" />
        </div>
      </div>
      
      <!-- Sidebar -->
      <div class="space-y-6">
        <!-- Character info -->
        <div v-if="showCharacters" class="bg-gray-800 rounded-xl p-6">
          <h3 class="text-xl font-bold text-white mb-4">Your Character</h3>
          <div v-if="selectedCharacter" class="space-y-3">
            <div class="flex justify-between items-center">
              <div>
                <h4 class="font-bold text-white">{{ selectedCharacter.name }}</h4>
                <p class="text-gray-300 text-sm">{{ selectedCharacter.race }} {{ selectedCharacter.class }} - Level {{ selectedCharacter.level }}</p>
              </div>
              <div class="text-right">
                <div class="text-sm text-gray-400">HP: {{ selectedCharacter.hit_points }}</div>
                <div class="text-sm text-gray-400">AC: {{ selectedCharacter.armor_class }}</div>
              </div>
            </div>
            
            <div class="grid grid-cols-3 gap-2">
              <div v-for="attr in attributes" :key="attr" class="text-center">
                <div class="text-xs text-gray-400">{{ attr.slice(0, 3).toUpperCase() }}</div>
                <div class="text-lg font-bold text-yellow-400">{{ selectedCharacter[attr] }}</div>
              </div>
            </div>
            
            <div class="pt-2">
              <select v-model="selectedCharacterId" class="w-full p-2 bg-gray-700 border border-gray-600 rounded">
                <option value="">Select Character</option>
                <option v-for="character in characters" :key="character.id" :value="character.id">
                  {{ character.name }}
                </option>
              </select>
            </div>
          </div>
          <div v-else class="text-center py-4">
            <p class="text-gray-300 mb-4">No character selected</p>
            <NuxtLink to="/characters" class="px-4 py-2 bg-green-600 hover:bg-green-700 rounded transition">
              Create Character
            </NuxtLink>
          </div>
        </div>
        
        <!-- Chat area -->
        <div v-if="showChat" class="bg-gray-800 rounded-xl p-6">
          <h3 class="text-xl font-bold text-white mb-4">Game Chat</h3>
          <div v-if="!canParticipateInSession" class="mb-4 rounded border border-amber-700 bg-amber-900/40 px-4 py-3 text-sm text-amber-200">
            Join the session before sending or viewing session chat.
          </div>
          <div class="chat-messages mb-4 space-y-3 max-h-64 overflow-y-auto">
            <div v-for="message in chatMessages" :key="message.id" class="bg-gray-700 p-3 rounded">
              <div class="flex items-center space-x-2 mb-1">
                <span class="font-bold text-white">{{ message.sender }}</span>
                <span class="text-xs text-gray-400">{{ message.time }}</span>
              </div>
              <p class="text-gray-300">{{ message.text }}</p>
            </div>
          </div>
          
          <div class="flex space-x-2">
            <input 
              v-model="chatInput" 
              type="text" 
              placeholder="Type a message..." 
              class="flex-1 p-2 bg-gray-700 border border-gray-600 rounded"
              :disabled="!canParticipateInSession"
              @keyup.enter="sendChatMessage"
            />
            <button 
              @click="sendChatMessage" 
              :disabled="!canParticipateInSession"
              :class="[
                'px-4 py-2 rounded transition',
                canParticipateInSession ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-900/40 text-gray-400 cursor-not-allowed'
              ]"
            >
              Send
            </button>
          </div>
        </div>
        
        <!-- Action buttons -->
        <div class="bg-gray-800 rounded-xl p-6">
          <h3 class="text-xl font-bold text-white mb-4">Actions</h3>
          <div v-if="!aiConfigured" class="mb-4 rounded border border-amber-700 bg-amber-900/40 px-4 py-3 text-sm text-amber-200">
            AI Game Master is not configured. Set `OPENROUTER_API_KEY` in `.env` and restart the app.
          </div>
          <div class="grid grid-cols-2 gap-2">
            <button @click="performAction('move')" :disabled="!canParticipateInSession" class="p-3 bg-gray-700 hover:bg-gray-600 rounded transition">
              <div class="text-center">
                <div class="text-2xl mb-1">🚶</div>
                <div class="text-sm text-gray-300">Move</div>
              </div>
            </button>
            <button @click="performAction('attack')" :disabled="!canParticipateInSession" class="p-3 bg-gray-700 hover:bg-gray-600 rounded transition">
              <div class="text-center">
                <div class="text-2xl mb-1">⚔️</div>
                <div class="text-sm text-gray-300">Attack</div>
              </div>
            </button>
            <button @click="performAction('cast')" :disabled="!canParticipateInSession" class="p-3 bg-gray-700 hover:bg-gray-600 rounded transition">
              <div class="text-center">
                <div class="text-2xl mb-1">✨</div>
                <div class="text-sm text-gray-300">Cast</div>
              </div>
            </button>
            <button @click="performAction('interact')" :disabled="!canParticipateInSession" class="p-3 bg-gray-700 hover:bg-gray-600 rounded transition">
              <div class="text-center">
                <div class="text-2xl mb-1">🤝</div>
                <div class="text-sm text-gray-300">Interact</div>
              </div>
            </button>
            <button
              @click="askAI"
              :disabled="!aiConfigured || !canParticipateInSession"
              :class="[
                'p-3 rounded transition col-span-2',
                aiConfigured && canParticipateInSession ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-700/50 text-gray-500 cursor-not-allowed'
              ]"
            >
              <div class="text-center">
                <div class="text-2xl mb-1">🤖</div>
                <div class="text-sm text-gray-300">Ask AI Game Master</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import DiceRoller from '../components/DiceRoller.vue'

const route = useRoute()
const runtimeConfig = useRuntimeConfig()
const showChat = ref(true)
const showCharacters = ref(true)
const chatInput = ref('')
const selectedCharacterId = ref('')
const characters = ref([])
const selectedCharacter = ref(null)
const messageRefreshHandle = ref(null)
const messagesLoading = ref(false)
const sendingMessage = ref(false)
const joiningSession = ref(false)
const sessionAccessChecked = ref(false)
const sessionLoadFailed = ref(false)
const attemptedStoredJoin = ref(false)
const sessionId = computed(() => {
  const value = route.query.session
  return typeof value === 'string' ? value : ''
})
const aiConfigured = computed(() => Boolean(runtimeConfig.public.aiConfigured))
const canParticipateInSession = computed(() => Boolean(session.value.isPlayer || session.value.isGameMaster))
const showJoinWarning = computed(() => (
  Boolean(sessionId.value) &&
  sessionAccessChecked.value &&
  !canParticipateInSession.value
))

const attributes = ['strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma']

const session = ref({
  name: 'Castle Ravenloft Adventure',
  description: 'A spooky adventure in the lands of Barovia',
  status: 'active',
  playerCount: 3,
  maxPlayers: 5,
  membershipCharacterId: null,
  isPlayer: false,
  isGameMaster: false,
})

const chatMessages = ref([])
const JOINED_SESSIONS_KEY = 'dnd_joined_sessions'

function getStoredJoinedSessions() {
  try {
    return JSON.parse(localStorage.getItem(JOINED_SESSIONS_KEY) || '{}')
  } catch {
    return {}
  }
}

function getStoredJoinedCharacterId(targetSessionId) {
  if (!import.meta.client || !targetSessionId) return ''
  const joinedSessions = getStoredJoinedSessions()
  return joinedSessions[targetSessionId] || ''
}

function storeJoinedCharacterId(targetSessionId, characterId) {
  if (!import.meta.client || !targetSessionId || !characterId) return
  const joinedSessions = getStoredJoinedSessions()
  joinedSessions[targetSessionId] = characterId
  localStorage.setItem(JOINED_SESSIONS_KEY, JSON.stringify(joinedSessions))
}

function clearStoredJoinedCharacterId(targetSessionId) {
  if (!import.meta.client || !targetSessionId) return
  const joinedSessions = getStoredJoinedSessions()
  delete joinedSessions[targetSessionId]
  localStorage.setItem(JOINED_SESSIONS_KEY, JSON.stringify(joinedSessions))
}

function startMessageRefresh() {
  if (messageRefreshHandle.value) {
    window.clearInterval(messageRefreshHandle.value)
  }

  if (sessionId.value && canParticipateInSession.value) {
    messageRefreshHandle.value = window.setInterval(() => {
      loadMessages(false)
    }, 3000)
  }
}

// Fetch characters on mount
onMounted(async () => {
  await Promise.all([
    loadCharacters(),
    loadSession(),
  ])

  if (!canParticipateInSession.value) {
    const storedCharacterId = getStoredJoinedCharacterId(sessionId.value)
    if (storedCharacterId && !attemptedStoredJoin.value) {
      attemptedStoredJoin.value = true
      if (characters.value.some(character => character.id === storedCharacterId)) {
        selectedCharacterId.value = storedCharacterId
      }
      await joinCurrentSession(true)
    }
  }

  if (canParticipateInSession.value) {
    await loadMessages()
  }

  startMessageRefresh()
})

onBeforeUnmount(() => {
  if (messageRefreshHandle.value) {
    window.clearInterval(messageRefreshHandle.value)
  }
})

async function loadCharacters() {
  try {
    const data = await $fetch('/api/characters')
    characters.value = data.data || []
    applyPreferredCharacterSelection()
  } catch (error) {
    console.error('Failed to load characters:', error)
  }
}

async function loadSession() {
  if (!sessionId.value) {
    sessionAccessChecked.value = true
    return
  }

  try {
    sessionLoadFailed.value = false
    const response = await $fetch(`/api/sessions/${sessionId.value}`)
    session.value = response.data
    applyPreferredCharacterSelection()
  } catch (error) {
    sessionLoadFailed.value = true
    console.error('Failed to load session:', error)
    chatMessages.value.unshift({
      id: Date.now(),
      sender: 'System',
      text: 'Unable to load the selected session. Using demo session details instead.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    })
  } finally {
    sessionAccessChecked.value = true
  }
}

async function loadMessages(showLoading = true) {
  if (!sessionId.value || !canParticipateInSession.value) {
    chatMessages.value = []
    return
  }

  try {
    if (showLoading) {
      messagesLoading.value = true
    }

    const response = await $fetch(`/api/sessions/${sessionId.value}/messages`)
    chatMessages.value = response.data || []
    scrollChatToBottom()
  } catch (error) {
    console.error('Failed to load messages:', error)
  } finally {
    if (showLoading) {
      messagesLoading.value = false
    }
  }
}

async function joinCurrentSession(silent = false) {
  if (!sessionId.value) return

  if (!selectedCharacterId.value) {
    if (!silent) {
      alert('Select or create a character before joining this session.')
    }
    return
  }

  try {
    joiningSession.value = true
    const response = await $fetch(`/api/sessions/${sessionId.value}/join`, {
      method: 'POST',
      body: {
        characterId: selectedCharacterId.value,
      },
    })

    session.value = {
      ...session.value,
      isPlayer: true,
      membershipCharacterId: response.data?.characterId || selectedCharacterId.value,
      membershipCharacterName: selectedCharacter.value?.name || session.value.membershipCharacterName || null,
      playerCount: response.data?.playerCount ?? session.value.playerCount,
    }
    sessionAccessChecked.value = true
    sessionLoadFailed.value = false
    storeJoinedCharacterId(sessionId.value, session.value.membershipCharacterId || selectedCharacterId.value)
    applyPreferredCharacterSelection()

    await loadMessages()
    startMessageRefresh()
  } catch (error) {
    console.error('Failed to join session from play screen:', error)
    if (!silent) {
      alert(error.data?.message || error.message || 'Failed to join session')
    }
  } finally {
    joiningSession.value = false
  }
}

function applyPreferredCharacterSelection() {
  if (characters.value.length === 0) {
    selectedCharacter.value = null
    selectedCharacterId.value = ''
    return
  }

  const membershipCharacterId = session.value.membershipCharacterId
  const preferredCharacter =
    (membershipCharacterId && characters.value.find(character => character.id === membershipCharacterId)) ||
    characters.value.find(character => character.id === selectedCharacterId.value) ||
    characters.value[0]

  selectedCharacterId.value = preferredCharacter?.id || ''
  selectedCharacter.value = preferredCharacter || null
}

watch(selectedCharacterId, (newId) => {
  selectedCharacter.value = characters.value.find(c => c.id === newId) || null
})

function getPlayerSenderName() {
  return selectedCharacter.value?.name?.trim() || 'You'
}

function scrollChatToBottom() {
  setTimeout(() => {
    const container = document.querySelector('.chat-messages')
    if (container) {
      container.scrollTop = container.scrollHeight
    }
  }, 100)
}

async function postMessage(payload) {
  if (!sessionId.value) {
    throw new Error('Session ID required for multiplayer chat')
  }

  const response = await $fetch(`/api/sessions/${sessionId.value}/messages`, {
    method: 'POST',
    body: payload,
  })

  const message = response.data
  if (!chatMessages.value.some(existingMessage => existingMessage.id === message.id)) {
    chatMessages.value.push(message)
  }
  scrollChatToBottom()

  return message
}

async function requestAiResponse(playerPrompt, { postPlayerPrompt = false } = {}) {
  if (!canParticipateInSession.value) {
    alert('Join the session before asking the AI Game Master.')
    return
  }

  if (!aiConfigured.value) {
    alert('AI Game Master is not configured. Set OPENROUTER_API_KEY in .env and restart the app.')
    return
  }

  const normalizedPrompt = playerPrompt.trim() || 'What happens next in our adventure?'

  if (postPlayerPrompt && playerPrompt.trim()) {
    await postMessage({
      content: normalizedPrompt,
      messageType: 'chat',
      senderType: 'player',
      characterId: selectedCharacterId.value || undefined,
    })
    chatInput.value = ''
  }

  const response = await $fetch('/api/ai/generate', {
    method: 'POST',
    body: {
      prompt: normalizedPrompt,
      sessionId: sessionId.value || 'demo',
    },
  })

  await postMessage({
    content: response.data.response,
    messageType: 'gm_narrative',
    senderType: 'gm',
    aiGenerated: true,
    metadata: {
      prompt: normalizedPrompt,
      isMock: response.data.isMock,
    },
  })
}

async function sendChatMessage() {
  if (!canParticipateInSession.value) {
    alert('Join the session before sending messages.')
    return
  }

  if (!chatInput.value.trim() || sendingMessage.value) return

  try {
    sendingMessage.value = true
    const playerPrompt = chatInput.value.trim()
    await postMessage({
      content: playerPrompt,
      messageType: 'chat',
      senderType: 'player',
      characterId: selectedCharacterId.value || undefined,
    })
    chatInput.value = ''
    await requestAiResponse(playerPrompt)
  } catch (error) {
    console.error('Failed to send chat message:', error)
    alert(error.data?.message || error.message || 'Failed to send message')
  } finally {
    sendingMessage.value = false
  }
}

async function performAction(action) {
  if (!canParticipateInSession.value) {
    alert('Join the session before performing actions.')
    return
  }

  const actions = {
    move: 'You move carefully forward.',
    attack: 'You prepare an attack stance.',
    cast: 'You begin casting a spell.',
    interact: 'You examine your surroundings.',
  }
  
  const message = actions[action] || 'You perform an action.'

  try {
    await postMessage({
      content: message,
      messageType: 'action',
      senderType: 'player',
      characterId: selectedCharacterId.value || undefined,
      metadata: {
        action,
        actor: getPlayerSenderName(),
      },
    })
  } catch (error) {
    console.error('Failed to send action:', error)
    alert(error.data?.message || error.message || 'Failed to perform action')
  }
}

async function askAI() {
  try {
    await requestAiResponse(chatInput.value, {
      postPlayerPrompt: Boolean(chatInput.value.trim()),
    })
  } catch (error) {
    console.error('AI request failed:', error)
    alert(error.data?.message || 'AI Game Master is currently unavailable.')
  }
}

function toggleChat() {
  showChat.value = !showChat.value
}

function toggleCharacters() {
  showCharacters.value = !showCharacters.value
}
</script>

<style scoped>
.chat-messages::-webkit-scrollbar {
  width: 6px;
}

.chat-messages::-webkit-scrollbar-track {
  background: #374151;
}

.chat-messages::-webkit-scrollbar-thumb {
  background: #4b5563;
  border-radius: 3px;
}
</style>
