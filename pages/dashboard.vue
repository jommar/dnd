<template>
  <div class="max-w-6xl mx-auto">
    <h1 class="text-3xl font-bold text-yellow-400 mb-8">Dashboard</h1>
    
    <div class="grid md:grid-cols-3 gap-6 mb-8">
      <!-- User stats -->
      <div class="bg-gray-800 rounded-xl p-6">
        <h2 class="text-xl font-bold text-white mb-4">Welcome Back</h2>
        <div v-if="user" class="flex items-center space-x-4">
          <img v-if="user.avatar_url" :src="user.avatar_url" class="w-16 h-16 rounded-full" />
          <div>
            <p class="text-lg text-white">{{ user.display_name }}</p>
            <p class="text-gray-300 text-sm">{{ user.email }}</p>
          </div>
        </div>
        <div class="mt-4">
          <NuxtLink to="/characters" class="inline-block px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded transition">
            Manage Characters
          </NuxtLink>
        </div>
      </div>
      
      <!-- Character stats -->
      <div class="bg-gray-800 rounded-xl p-6">
        <h2 class="text-xl font-bold text-white mb-4">Your Characters</h2>
        <div v-if="loadingCharacters" class="text-center py-4">
          <div class="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-yellow-400"></div>
        </div>
        <div v-else-if="characters.length === 0" class="text-center py-4">
          <p class="text-gray-300 mb-4">No characters yet</p>
          <NuxtLink to="/characters" class="px-4 py-2 bg-green-600 hover:bg-green-700 rounded transition">
            Create First Character
          </NuxtLink>
        </div>
        <div v-else class="space-y-3">
          <div v-for="character in characters.slice(0, 3)" :key="character.id" class="bg-gray-700 p-3 rounded">
            <div class="flex justify-between items-center">
              <div>
                <h3 class="font-semibold text-white">{{ character.name }}</h3>
                <p class="text-gray-300 text-sm">{{ character.race }} {{ character.class }} - Level {{ character.level }}</p>
              </div>
              <div class="text-right">
                <div class="text-sm text-gray-400">HP: {{ character.hit_points }}</div>
                <div class="text-sm text-gray-400">AC: {{ character.armor_class }}</div>
              </div>
            </div>
          </div>
          <div class="pt-2">
            <NuxtLink to="/characters" class="text-blue-400 hover:text-blue-300 text-sm">
              View all characters →
            </NuxtLink>
          </div>
        </div>
      </div>
      
      <!-- Quick actions -->
      <div class="bg-gray-800 rounded-xl p-6">
        <h2 class="text-xl font-bold text-white mb-4">Quick Actions</h2>
        <div class="space-y-3">
          <NuxtLink to="/characters" class="block p-3 bg-gray-700 hover:bg-gray-600 rounded transition">
            <div class="flex items-center space-x-3">
              <div class="text-yellow-400 text-xl">🧙</div>
              <div>
                <p class="font-semibold text-white">Create Character</p>
                <p class="text-gray-300 text-sm">Start a new adventure</p>
              </div>
            </div>
          </NuxtLink>
          <NuxtLink to="/sessions" class="block p-3 bg-gray-700 hover:bg-gray-600 rounded transition">
            <div class="flex items-center space-x-3">
              <div class="text-yellow-400 text-xl">🎲</div>
              <div>
                <p class="font-semibold text-white">Find Sessions</p>
                <p class="text-gray-300 text-sm">Join or create a game</p>
              </div>
            </div>
          </NuxtLink>
          <NuxtLink to="/play" class="block p-3 bg-gray-700 hover:bg-gray-600 rounded transition">
            <div class="flex items-center space-x-3">
              <div class="text-yellow-400 text-xl">⚔️</div>
              <div>
                <p class="font-semibold text-white">Quick Play</p>
                <p class="text-gray-300 text-sm">Start playing now</p>
              </div>
            </div>
          </NuxtLink>
        </div>
      </div>
    </div>
    
    <!-- Recent sessions section -->
    <div class="bg-gray-800 rounded-xl p-6 mb-8">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-2xl font-bold text-white">Recent Game Sessions</h2>
        <NuxtLink to="/sessions" class="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded transition">
          View All Sessions
        </NuxtLink>
      </div>
      
      <div v-if="loadingSessions" class="text-center py-8">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
      </div>
      
      <div v-else-if="sessions.length === 0" class="text-center py-8">
        <div class="text-4xl mb-4">🎲</div>
        <h3 class="text-xl text-white mb-2">No Game Sessions Yet</h3>
        <p class="text-gray-300 mb-4">Join or create your first game session to start playing!</p>
        <button @click="createSession" class="px-6 py-3 bg-green-600 hover:bg-green-700 rounded-lg transition">
          Create First Session
        </button>
      </div>
      
      <div v-else class="grid md:grid-cols-2 gap-6">
        <div v-for="session in sessions.slice(0, 4)" :key="session.id" class="bg-gray-700 rounded-xl p-5 hover:bg-gray-650 transition">
          <div class="flex justify-between items-start mb-3">
            <div>
              <h3 class="text-lg font-bold text-white">{{ session.name }}</h3>
              <p class="text-gray-300 text-sm">{{ session.description || 'No description' }}</p>
            </div>
            <div class="flex items-center space-x-2">
              <span :class="{
                'px-2 py-1 rounded text-xs': true,
                'bg-yellow-900 text-yellow-200': session.status === 'pending',
                'bg-green-900 text-green-200': session.status === 'active',
                'bg-blue-900 text-blue-200': session.status === 'paused',
                'bg-gray-900 text-gray-200': session.status === 'completed',
              }">
                {{ session.status }}
              </span>
            </div>
          </div>
          
          <div class="flex items-center space-x-3 mb-3">
            <img v-if="session.gameMaster.avatar" :src="session.gameMaster.avatar" class="w-8 h-8 rounded-full" />
            <div class="text-gray-300 text-sm">
              GM: {{ session.gameMaster.name }}
            </div>
          </div>
          
          <div class="flex justify-between items-center text-sm text-gray-400">
            <div>
              Players: {{ session.playerCount }}/{{ session.maxPlayers }}
            </div>
            <div>
              Created: {{ formatDate(session.createdAt) }}
            </div>
          </div>
          
          <div class="mt-4">
            <NuxtLink :to="`/play?session=${session.id}`" class="block text-center px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded transition">
              Join Session
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Dice roller component -->
    <div class="bg-gray-800 rounded-xl p-6">
      <h2 class="text-2xl font-bold text-white mb-4">Quick Dice Roller</h2>
      <DiceRoller />
    </div>
  </div>
</template>

<script setup>
import DiceRoller from '../components/DiceRoller.vue'

const user = ref(null)
const characters = ref([])
const sessions = ref([])
const loadingCharacters = ref(true)
const loadingSessions = ref(true)

// Fetch user data
onMounted(async () => {
  await loadUser()
  await loadCharacters()
  await loadSessions()
})

async function loadUser() {
  try {
    const data = await $fetch('/api/auth/me')
    if (data.success) {
      user.value = data.user
    }
  } catch (error) {
    console.error('Failed to load user:', error)
  }
}

async function loadCharacters() {
  try {
    const data = await $fetch('/api/characters')
    characters.value = data.data || []
  } catch (error) {
    console.error('Failed to load characters:', error)
  } finally {
    loadingCharacters.value = false
  }
}

async function loadSessions() {
  try {
    const data = await $fetch('/api/sessions')
    sessions.value = data.data || []
  } catch (error) {
    console.error('Failed to load sessions:', error)
  } finally {
    loadingSessions.value = false
  }
}

function formatDate(dateString) {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function createSession() {
  // Navigate to sessions page with create mode
  navigateTo('/sessions?create=true')
}
</script>