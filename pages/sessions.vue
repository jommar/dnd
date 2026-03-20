<template>
  <div class="max-w-6xl mx-auto">
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-3xl font-bold text-yellow-400">Game Sessions</h1>
      <button @click="showCreateForm = true" class="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition">
        + Create New Session
      </button>
    </div>
    
    <!-- Create session form -->
    <div v-if="showCreateForm" class="bg-gray-800 rounded-xl p-6 mb-8">
      <h2 class="text-2xl font-bold text-white mb-4">Create Game Session</h2>
      <form @submit.prevent="createSession" class="space-y-4">
        <div class="grid md:grid-cols-2 gap-4">
          <div>
            <label class="block text-gray-300 mb-2">Session Name</label>
            <input v-model="newSession.name" type="text" class="w-full p-2 bg-gray-700 border border-gray-600 rounded" required />
          </div>
          <div>
            <label class="block text-gray-300 mb-2">Max Players</label>
            <input v-model="newSession.maxPlayers" type="number" min="1" max="10" class="w-full p-2 bg-gray-700 border border-gray-600 rounded" />
          </div>
          <div class="md:col-span-2">
            <label class="block text-gray-300 mb-2">Description</label>
            <textarea v-model="newSession.description" class="w-full p-2 bg-gray-700 border border-gray-600 rounded" rows="3"></textarea>
          </div>
        </div>
        
        <div class="flex justify-end space-x-4">
          <button type="button" @click="showCreateForm = false" class="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded">
            Cancel
          </button>
          <button type="submit" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded">
            Create Session
          </button>
        </div>
      </form>
    </div>
    
    <!-- Filter controls -->
    <div class="bg-gray-800 rounded-xl p-6 mb-6">
      <div class="flex flex-wrap gap-4">
        <button 
          v-for="filter in filters" 
          :key="filter.value"
          @click="setFilter(filter.value)"
          :class="[
            'px-4 py-2 rounded transition',
            activeFilter === filter.value 
              ? 'bg-yellow-600 text-white' 
              : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
          ]"
        >
          {{ filter.label }}
        </button>
      </div>
    </div>
    
    <!-- Sessions list -->
    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div>
      <p class="text-gray-300 mt-4">Loading sessions...</p>
    </div>
    
    <div v-else-if="filteredSessions.length === 0" class="text-center py-12 bg-gray-800 rounded-xl">
      <div class="text-4xl mb-4">🎲</div>
      <h3 class="text-2xl text-white mb-2">No Sessions Found</h3>
      <p class="text-gray-300 mb-6">
        {{
          activeFilter === 'all' 
            ? 'There are no game sessions available.' 
            : `No ${activeFilter} sessions found.`
        }}
      </p>
      <button @click="showCreateForm = true" class="px-6 py-3 bg-green-600 hover:bg-green-700 rounded-lg">
        Create First Session
      </button>
    </div>
    
    <div v-else class="grid md:grid-cols-2 gap-6">
      <div v-for="session in filteredSessions" :key="session.id" class="bg-gray-800 rounded-xl p-6 hover:bg-gray-750 transition">
        <div class="flex justify-between items-start mb-4">
          <div>
            <h3 class="text-xl font-bold text-white">{{ session.name }}</h3>
            <p class="text-gray-300 text-sm mt-1">{{ session.description || 'No description' }}</p>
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
            <span v-if="session.isPlayer" class="px-2 py-1 bg-blue-900 text-blue-200 rounded text-xs">
              Joined
            </span>
          </div>
        </div>
        
        <div class="flex items-center space-x-3 mb-4">
          <img v-if="session.gameMaster.avatar" :src="session.gameMaster.avatar" class="w-10 h-10 rounded-full" />
          <div>
            <p class="text-gray-300">Game Master</p>
            <p class="text-white font-semibold">{{ session.gameMaster.name }}</p>
          </div>
        </div>
        
        <div class="grid grid-cols-2 gap-4 mb-4">
          <div class="text-center">
            <div class="text-sm text-gray-400">Players</div>
            <div class="text-xl font-bold text-white">
              {{ session.playerCount }}/{{ session.maxPlayers }}
            </div>
          </div>
          <div class="text-center">
            <div class="text-sm text-gray-400">Created</div>
            <div class="text-white">{{ formatDate(session.createdAt) }}</div>
          </div>
        </div>
        
        <div class="flex justify-end space-x-2">
          <button 
            v-if="!session.isPlayer && session.status === 'pending' && session.playerCount < session.maxPlayers"
            @click="joinSession(session)"
            class="px-4 py-2 bg-green-600 hover:bg-green-700 rounded transition"
          >
            Join
          </button>
          <button 
            v-else-if="session.isPlayer"
            @click="leaveSession(session)"
            class="px-4 py-2 bg-red-600 hover:bg-red-700 rounded transition"
          >
            Leave
          </button>
          <NuxtLink 
            :to="`/play?session=${session.id}`"
            class="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded transition inline-block"
          >
            Enter
          </NuxtLink>
        </div>
      </div>
    </div>
    
    <!-- Pagination -->
    <div v-if="sessions.length > 0" class="mt-8 flex justify-center">
      <div class="bg-gray-800 rounded-xl p-4">
        <p class="text-gray-300">
          Showing {{ filteredSessions.length }} of {{ sessions.length }} sessions
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
const showCreateForm = ref(false)
const loading = ref(true)
const sessions = ref([])
const activeFilter = ref('all')

const filters = [
  { label: 'All Sessions', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Pending', value: 'pending' },
  { label: 'Available', value: 'available' },
  { label: 'My Sessions', value: 'mine' },
]

const newSession = ref({
  name: '',
  description: '',
  maxPlayers: 5,
})

// Filter sessions based on active filter
const filteredSessions = computed(() => {
  if (activeFilter.value === 'all') return sessions.value
  
  return sessions.value.filter(session => {
    switch (activeFilter.value) {
      case 'active':
        return session.status === 'active'
      case 'pending':
        return session.status === 'pending'
      case 'available':
        return session.status === 'pending' && 
               session.playerCount < session.maxPlayers &&
               !session.isPlayer
      case 'mine':
        return session.isPlayer || session.isGameMaster
      default:
        return true
    }
  })
})

// Fetch sessions
onMounted(async () => {
  await loadSessions()
})

async function loadSessions() {
  try {
    loading.value = true
    const data = await $fetch('/api/sessions')
    sessions.value = data.data || []
  } catch (error) {
    console.error('Error loading sessions:', error)
  } finally {
    loading.value = false
  }
}

async function createSession() {
  try {
    // In a real implementation, this would call an API endpoint
    // For now, we'll create a mock session
    const mockSession = {
      id: 'session_' + Date.now(),
      name: newSession.value.name,
      description: newSession.value.description,
      status: 'pending',
      maxPlayers: newSession.value.maxPlayers,
      playerCount: 1,
      gameMaster: {
        id: 'current-user',
        name: 'You',
        avatar: '',
      },
      createdAt: new Date().toISOString(),
      isPlayer: true,
      isGameMaster: true,
    }
    
    sessions.value.unshift(mockSession)
    showCreateForm.value = false
    resetNewSession()
    
    alert('Session created successfully! In the full implementation, this would save to the database.')
  } catch (error) {
    console.error('Error creating session:', error)
    alert('Failed to create session')
  }
}

async function joinSession(session) {
  try {
    // In a real implementation, this would call an API endpoint
    session.isPlayer = true
    session.playerCount++
    alert(`Joined session: ${session.name}`)
  } catch (error) {
    console.error('Error joining session:', error)
    alert('Failed to join session')
  }
}

async function leaveSession(session) {
  if (!confirm(`Leave session "${session.name}"?`)) return
  
  try {
    // In a real implementation, this would call an API endpoint
    session.isPlayer = false
    session.playerCount--
    alert(`Left session: ${session.name}`)
  } catch (error) {
    console.error('Error leaving session:', error)
    alert('Failed to leave session')
  }
}

function setFilter(filter) {
  activeFilter.value = filter
}

function resetNewSession() {
  newSession.value = {
    name: '',
    description: '',
    maxPlayers: 5,
  }
}

function formatDate(dateString) {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    year: 'numeric'
  })
}
</script>