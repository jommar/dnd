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
        <div class="bg-gray-800 rounded-xl p-6">
          <h3 class="text-xl font-bold text-white mb-4">Dice Roller</h3>
          <DiceRoller :session-id="sessionId" :character-id="selectedCharacterId" />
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
              @keyup.enter="sendChatMessage"
            />
            <button 
              @click="sendChatMessage" 
              class="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded transition"
            >
              Send
            </button>
          </div>
        </div>
        
        <!-- Action buttons -->
        <div class="bg-gray-800 rounded-xl p-6">
          <h3 class="text-xl font-bold text-white mb-4">Actions</h3>
          <div class="grid grid-cols-2 gap-2">
            <button @click="performAction('move')" class="p-3 bg-gray-700 hover:bg-gray-600 rounded transition">
              <div class="text-center">
                <div class="text-2xl mb-1">🚶</div>
                <div class="text-sm text-gray-300">Move</div>
              </div>
            </button>
            <button @click="performAction('attack')" class="p-3 bg-gray-700 hover:bg-gray-600 rounded transition">
              <div class="text-center">
                <div class="text-2xl mb-1">⚔️</div>
                <div class="text-sm text-gray-300">Attack</div>
              </div>
            </button>
            <button @click="performAction('cast')" class="p-3 bg-gray-700 hover:bg-gray-600 rounded transition">
              <div class="text-center">
                <div class="text-2xl mb-1">✨</div>
                <div class="text-sm text-gray-300">Cast</div>
              </div>
            </button>
            <button @click="performAction('interact')" class="p-3 bg-gray-700 hover:bg-gray-600 rounded transition">
              <div class="text-center">
                <div class="text-2xl mb-1">🤝</div>
                <div class="text-sm text-gray-300">Interact</div>
              </div>
            </button>
            <button @click="askAI" class="p-3 bg-gray-700 hover:bg-gray-600 rounded transition col-span-2">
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
const showChat = ref(true)
const showCharacters = ref(true)
const chatInput = ref('')
const selectedCharacterId = ref('')
const characters = ref([])
const selectedCharacter = ref(null)
const sessionId = computed(() => {
  const value = route.query.session
  return typeof value === 'string' ? value : ''
})

const attributes = ['strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma']

const session = ref({
  name: 'Castle Ravenloft Adventure',
  description: 'A spooky adventure in the lands of Barovia',
  status: 'active',
  playerCount: 3,
  maxPlayers: 5,
})

const chatMessages = ref([
  { id: 1, sender: 'AI Game Master', text: 'Welcome to Castle Ravenloft! The gates creak ominously.', time: '10:00' },
  { id: 2, sender: 'Player 1', text: 'I check for traps on the gate.', time: '10:01' },
  { id: 3, sender: 'AI Game Master', text: 'Your investigation reveals no traps, but you notice claw marks on the wood.', time: '10:02' },
  { id: 4, sender: 'Player 2', text: 'I draw my sword and prepare for battle.', time: '10:03' },
])

// Fetch characters on mount
onMounted(async () => {
  await Promise.all([
    loadCharacters(),
    loadSession(),
  ])
})

async function loadCharacters() {
  try {
    const data = await $fetch('/api/characters')
    characters.value = data.data || []
    
    if (characters.value.length > 0) {
      selectedCharacterId.value = characters.value[0].id
      selectedCharacter.value = characters.value[0]
    }
  } catch (error) {
    console.error('Failed to load characters:', error)
  }
}

async function loadSession() {
  if (!sessionId.value) return

  try {
    const response = await $fetch(`/api/sessions/${sessionId.value}`)
    session.value = response.data
  } catch (error) {
    console.error('Failed to load session:', error)
    chatMessages.value.unshift({
      id: Date.now(),
      sender: 'System',
      text: 'Unable to load the selected session. Using demo session details instead.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    })
  }
}

watch(selectedCharacterId, (newId) => {
  selectedCharacter.value = characters.value.find(c => c.id === newId) || null
})

function sendChatMessage() {
  if (!chatInput.value.trim()) return
  
  chatMessages.value.push({
    id: Date.now(),
    sender: 'You',
    text: chatInput.value,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  })
  
  chatInput.value = ''
  
  // Auto-scroll to bottom
  setTimeout(() => {
    const container = document.querySelector('.chat-messages')
    if (container) {
      container.scrollTop = container.scrollHeight
    }
  }, 100)
}

function performAction(action) {
  const actions = {
    move: 'You move carefully forward.',
    attack: 'You prepare an attack stance.',
    cast: 'You begin casting a spell.',
    interact: 'You examine your surroundings.',
  }
  
  const message = actions[action] || 'You perform an action.'
  
  chatMessages.value.push({
    id: Date.now(),
    sender: 'You',
    text: message,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  })
}

async function askAI() {
  try {
    const response = await $fetch('/api/ai/generate', {
      method: 'POST',
      body: {
        prompt: 'What happens next in our adventure?',
        sessionId: sessionId.value || 'demo',
      },
    })
    
    chatMessages.value.push({
      id: Date.now(),
      sender: 'AI Game Master',
      text: response.data.response,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    })
  } catch (error) {
    console.error('AI request failed:', error)
    chatMessages.value.push({
      id: Date.now(),
      sender: 'System',
      text: 'AI Game Master is currently unavailable.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    })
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
