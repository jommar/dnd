<template>
  <div class="max-w-6xl mx-auto">
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-3xl font-bold text-yellow-400">Game Sessions</h1>
      <button
        class="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition"
        @click="showCreateForm = true"
      >
        + Create New Session
      </button>
    </div>

    <!-- Create session form -->
    <div v-if="showCreateForm" class="bg-gray-800 rounded-xl p-6 mb-8">
      <h2 class="text-2xl font-bold text-white mb-4">Create Game Session</h2>
      <form class="space-y-4" @submit.prevent="createSession">
        <div class="grid md:grid-cols-2 gap-4">
          <div>
            <label class="block text-gray-300 mb-2">Session Name</label>
            <input
              v-model="newSession.name"
              type="text"
              class="w-full p-2 bg-gray-700 border border-gray-600 rounded"
              required
            />
          </div>
          <div>
            <label class="block text-gray-300 mb-2">Max Players</label>
            <input
              v-model="newSession.maxPlayers"
              type="number"
              min="1"
              max="10"
              class="w-full p-2 bg-gray-700 border border-gray-600 rounded"
            />
          </div>
          <div class="md:col-span-2">
            <label class="block text-gray-300 mb-2">Description</label>
            <textarea
              v-model="newSession.description"
              class="w-full p-2 bg-gray-700 border border-gray-600 rounded"
              rows="3"
            ></textarea>
          </div>
        </div>

        <div class="flex justify-end space-x-4">
          <button
            type="button"
            class="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded"
            @click="showCreateForm = false"
          >
            Cancel
          </button>
          <button
            type="submit"
            class="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded"
          >
            Create Session
          </button>
        </div>

        <div
          v-if="createError"
          class="rounded border border-red-700 bg-red-900/40 px-4 py-3 text-red-200"
        >
          {{ createError }}
        </div>
      </form>
    </div>

    <!-- Filter controls -->
    <div class="bg-gray-800 rounded-xl p-6 mb-6">
      <div class="flex flex-wrap gap-4">
        <button
          v-for="filter in filters"
          :key="filter.value"
          :class="[
            'px-4 py-2 rounded transition',
            activeFilter === filter.value
              ? 'bg-yellow-600 text-white'
              : 'bg-gray-700 hover:bg-gray-600 text-gray-300',
          ]"
          @click="setFilter(filter.value)"
        >
          {{ filter.label }}
        </button>
      </div>
    </div>

    <!-- Sessions list -->
    <div v-if="loading" class="text-center py-12">
      <div
        class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"
      ></div>
      <p class="text-gray-300 mt-4">Loading sessions...</p>
    </div>

    <div
      v-else-if="filteredSessions.length === 0"
      class="text-center py-12 bg-gray-800 rounded-xl"
    >
      <div class="text-4xl mb-4">🎲</div>
      <h3 class="text-2xl text-white mb-2">No Sessions Found</h3>
      <p class="text-gray-300 mb-6">
        {{
          activeFilter === "all"
            ? "There are no game sessions available."
            : `No ${activeFilter} sessions found.`
        }}
      </p>
      <button
        class="px-6 py-3 bg-green-600 hover:bg-green-700 rounded-lg"
        @click="showCreateForm = true"
      >
        Create First Session
      </button>
    </div>

    <div v-else class="grid md:grid-cols-2 gap-6">
      <div
        v-for="session in filteredSessions"
        :key="session.id"
        class="bg-gray-800 rounded-xl p-6 hover:bg-gray-750 transition"
      >
        <div class="flex justify-between items-start mb-4">
          <div>
            <h3 class="text-xl font-bold text-white">{{ session.name }}</h3>
            <p class="text-gray-300 text-sm mt-1">
              {{ session.description || "No description" }}
            </p>
          </div>
          <div class="flex items-center space-x-2">
            <span
              :class="{
                'px-2 py-1 rounded text-xs': true,
                'bg-yellow-900 text-yellow-200': session.status === 'pending',
                'bg-green-900 text-green-200': session.status === 'active',
                'bg-blue-900 text-blue-200': session.status === 'paused',
                'bg-gray-900 text-gray-200': session.status === 'completed',
              }"
            >
              {{ session.status }}
            </span>
            <span
              v-if="session.isPlayer"
              class="px-2 py-1 bg-blue-900 text-blue-200 rounded text-xs"
            >
              Joined
            </span>
          </div>
        </div>

        <div class="flex items-center space-x-3 mb-4">
          <img
            v-if="session.gameMaster.avatar"
            :src="session.gameMaster.avatar"
            class="w-10 h-10 rounded-full"
          />
          <div>
            <p class="text-gray-300">Game Master</p>
            <p class="text-white font-semibold">
              {{ session.gameMaster.name }}
            </p>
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
            v-if="session.isGameMaster"
            class="px-4 py-2 bg-red-700 hover:bg-red-800 rounded transition"
            @click="deleteSession(session)"
          >
            Delete
          </button>
          <button
            v-if="
              !session.isPlayer &&
              ['pending', 'active'].includes(session.status) &&
              session.playerCount < session.maxPlayers
            "
            class="px-4 py-2 bg-green-600 hover:bg-green-700 rounded transition"
            @click="joinSession(session)"
          >
            Join
          </button>
          <button
            v-else-if="session.isPlayer"
            class="px-4 py-2 bg-red-600 hover:bg-red-700 rounded transition"
            @click="leaveSession(session)"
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
          Showing {{ filteredSessions.length }} of
          {{ sessions.length }} sessions
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
const route = useRoute();
const showCreateForm = ref(false);
const loading = ref(true);
const sessions = ref([]);
const activeFilter = ref("all");
const createError = ref("");
const sessionRefreshHandle = ref(null);
const JOINED_SESSIONS_KEY = "dnd_joined_sessions";

const filters = [
  { label: "All Sessions", value: "all" },
  { label: "Active", value: "active" },
  { label: "Pending", value: "pending" },
  { label: "Available", value: "available" },
  { label: "My Sessions", value: "mine" },
];

const newSession = ref({
  name: "",
  description: "",
  maxPlayers: 5,
});

function getStoredJoinedSessions() {
  try {
    return JSON.parse(localStorage.getItem(JOINED_SESSIONS_KEY) || "{}");
  } catch {
    return {};
  }
}

function storeJoinedCharacterId(sessionId, characterId) {
  if (!sessionId || !characterId) return;
  const joinedSessions = getStoredJoinedSessions();
  joinedSessions[sessionId] = characterId;
  localStorage.setItem(JOINED_SESSIONS_KEY, JSON.stringify(joinedSessions));
}

function clearStoredJoinedCharacterId(sessionId) {
  if (!sessionId) return;

  const joinedSessions = getStoredJoinedSessions();

  // Use rest destructuring to create a new object without the sessionId key
  // We use '_' as a placeholder for the value we are discarding
  const { [sessionId]: _, ...updatedSessions } = joinedSessions;

  localStorage.setItem(JOINED_SESSIONS_KEY, JSON.stringify(updatedSessions));
}

// Filter sessions based on active filter
const filteredSessions = computed(() => {
  if (activeFilter.value === "all") return sessions.value;

  return sessions.value.filter((session) => {
    switch (activeFilter.value) {
      case "active":
        return session.status === "active";
      case "pending":
        return session.status === "pending";
      case "available":
        return (
          ["pending", "active"].includes(session.status) &&
          session.playerCount < session.maxPlayers &&
          !session.isPlayer
        );
      case "mine":
        return session.isPlayer || session.isGameMaster;
      default:
        return true;
    }
  });
});

// Fetch sessions
onMounted(async () => {
  if (route.query.create === "true") {
    showCreateForm.value = true;
  }
  await loadSessions();

  sessionRefreshHandle.value = window.setInterval(() => {
    loadSessions(false);
  }, 5000);
});

onBeforeUnmount(() => {
  if (sessionRefreshHandle.value) {
    window.clearInterval(sessionRefreshHandle.value);
  }
});

async function loadSessions(showLoading = true) {
  try {
    if (showLoading) {
      loading.value = true;
    }
    const data = await $fetch("/api/sessions");
    sessions.value = data.data || [];
  } catch (error) {
    console.error("Error loading sessions:", error);
  } finally {
    if (showLoading) {
      loading.value = false;
    }
  }
}

async function createSession() {
  try {
    createError.value = "";
    const response = await $fetch("/api/sessions", {
      method: "POST",
      body: newSession.value,
    });

    sessions.value.unshift(response.data);
    showCreateForm.value = false;
    resetNewSession();
  } catch (error) {
    console.error("Error creating session:", error);
    createError.value = error.data?.message || "Failed to create session";
  }
}

async function joinSession(session) {
  try {
    const response = await $fetch(`/api/sessions/${session.id}/join`, {
      method: "POST",
    });

    session.isPlayer = true;
    session.playerCount = response.data.playerCount;
    if (response.data.characterId) {
      storeJoinedCharacterId(session.id, response.data.characterId);
    }
  } catch (error) {
    console.error("Error joining session:", error);
    alert(error.data?.message || "Failed to join session");
  }
}

async function leaveSession(session) {
  if (!confirm(`Leave session "${session.name}"?`)) return;

  try {
    const response = await $fetch(`/api/sessions/${session.id}/join`, {
      method: "DELETE",
    });

    session.isPlayer = false;
    session.playerCount = response.data.playerCount;
    clearStoredJoinedCharacterId(session.id);
  } catch (error) {
    console.error("Error leaving session:", error);
    alert(error.data?.message || "Failed to leave session");
  }
}

async function deleteSession(session) {
  if (!confirm(`Delete session "${session.name}"? This cannot be undone.`))
    return;

  try {
    await $fetch(`/api/sessions/${session.id}`, {
      method: "DELETE",
    });

    clearStoredJoinedCharacterId(session.id);
    sessions.value = sessions.value.filter(
      (existingSession) => existingSession.id !== session.id,
    );
  } catch (error) {
    console.error("Error deleting session:", error);
    alert(error.data?.message || "Failed to delete session");
  }
}

function setFilter(filter) {
  activeFilter.value = filter;
}

function resetNewSession() {
  newSession.value = {
    name: "",
    description: "",
    maxPlayers: 5,
  };
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
</script>
