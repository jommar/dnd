<template>
  <div class="max-w-6xl mx-auto">
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-3xl font-bold text-yellow-500 tracking-tight">
        Dashboard
      </h1>
      <div class="text-sm text-gray-400">
        {{
          new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })
        }}
      </div>
    </div>

    <div class="grid md:grid-cols-3 gap-6 mb-8">
      <!-- User profile -->
      <div class="bg-gray-800 rounded-xl p-6 border border-gray-700 shadow-xl">
        <h2
          class="text-xl font-bold text-white mb-6 border-b border-gray-700 pb-2"
        >
          Adventurer
        </h2>
        <div v-if="user" class="flex items-center space-x-4">
          <img
            v-if="user.avatar_url"
            :src="user.avatar_url"
            class="w-16 h-16 rounded-full border-2 border-yellow-500/30"
          />
          <div
            v-else
            class="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center text-2xl border-2 border-yellow-500/30"
          >
            👤
          </div>
          <div>
            <p class="text-lg font-bold text-white leading-tight">
              {{ user.display_name }}
            </p>
            <p class="text-gray-400 text-sm truncate max-w-[150px]">
              {{ user.email }}
            </p>
          </div>
        </div>
        <div class="mt-6">
          <UButton
            to="/characters"
            color="primary"
            variant="soft"
            block
            icon="i-heroicons-user-group"
          >
            Manage Characters
          </UButton>
        </div>
      </div>

      <!-- Character quick list -->
      <div class="bg-gray-800 rounded-xl p-6 border border-gray-700 shadow-xl">
        <h2
          class="text-xl font-bold text-white mb-6 border-b border-gray-700 pb-2 flex justify-between items-center"
        >
          Your Heroes
          <span
            class="text-xs bg-gray-700 px-2 py-0.5 rounded-full text-gray-300 font-normal"
          >
            {{ characters.length }}
          </span>
        </h2>
        <div v-if="loadingCharacters" class="text-center py-4">
          <UIcon
            name="i-heroicons-arrow-path"
            class="animate-spin text-2xl text-yellow-500"
          />
        </div>
        <div v-else-if="characters.length === 0" class="text-center py-4">
          <p class="text-gray-400 mb-4 text-sm">No characters yet</p>
          <UButton
            to="/characters"
            color="green"
            variant="solid"
            size="sm"
            icon="i-heroicons-plus"
          >
            Create Hero
          </UButton>
        </div>
        <div v-else class="space-y-3">
          <div
            v-for="character in characters.slice(0, 2)"
            :key="character.id"
            class="bg-gray-700/50 p-3 rounded-lg border border-gray-600 hover:border-yellow-500/30 transition-colors"
          >
            <div class="flex justify-between items-center">
              <div>
                <h3 class="font-bold text-white text-sm">
                  {{ character.name }}
                </h3>
                <p class="text-gray-400 text-xs">
                  {{ character.race }} {{ character.class }} · Lv
                  {{ character.level }}
                </p>
              </div>
              <div class="text-right">
                <div class="text-xs text-yellow-500/80 font-medium">
                  HP {{ character.hit_points }} · AC {{ character.armor_class }}
                </div>
              </div>
            </div>
          </div>
          <div class="pt-1 text-center">
            <NuxtLink
              to="/characters"
              class="text-yellow-500 hover:text-yellow-400 text-xs font-medium transition flex items-center justify-center gap-1"
            >
              View all characters
              <span class="i-heroicons-arrow-right text-[10px]" />
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- Quick actions -->
      <div class="bg-gray-800 rounded-xl p-6 border border-gray-700 shadow-xl">
        <h2
          class="text-xl font-bold text-white mb-6 border-b border-gray-700 pb-2"
        >
          Quick Actions
        </h2>
        <div class="space-y-2">
          <UButton
            to="/play"
            color="primary"
            variant="solid"
            block
            icon="i-heroicons-play-circle"
            class="justify-start py-2.5"
          >
            Start Playing
          </UButton>
          <UButton
            to="/sessions"
            color="gray"
            variant="solid"
            block
            icon="i-heroicons-user-group"
            class="justify-start py-2.5"
          >
            Find Sessions
          </UButton>
          <UButton
            to="/characters"
            color="gray"
            variant="solid"
            block
            icon="i-heroicons-user-plus"
            class="justify-start py-2.5"
          >
            Create Character
          </UButton>
        </div>
      </div>
    </div>

    <!-- Recent sessions -->
    <div
      class="bg-gray-800 rounded-xl p-6 mb-8 border border-gray-700 shadow-xl"
    >
      <div
        class="flex justify-between items-center mb-8 border-b border-gray-700 pb-3"
      >
        <h2 class="text-2xl font-bold text-white flex items-center gap-2">
          <span class="i-heroicons-rectangle-group text-yellow-500" />
          Recent Adventures
        </h2>
        <UButton
          to="/sessions"
          color="gray"
          variant="link"
          icon="i-heroicons-arrow-right"
          trailing
        >
          View All
        </UButton>
      </div>

      <div v-if="loadingSessions" class="text-center py-12">
        <UIcon
          name="i-heroicons-arrow-path"
          class="animate-spin text-4xl text-yellow-500"
        />
      </div>

      <div
        v-else-if="sessions.length === 0"
        class="text-center py-12 bg-gray-700/20 rounded-xl border border-dashed border-gray-600"
      >
        <div class="text-5xl mb-4 grayscale opacity-50">🏰</div>
        <h3 class="text-xl font-bold text-white mb-2">The Tavern is Quiet</h3>
        <p class="text-gray-400 mb-6 max-w-md mx-auto">
          You haven't joined any adventures yet. The realm awaits your arrival!
        </p>
        <UButton
          to="/sessions?create=true"
          color="green"
          variant="solid"
          size="lg"
          icon="i-heroicons-plus-circle"
        >
          Embark on First Quest
        </UButton>
      </div>

      <div v-else class="grid md:grid-cols-2 gap-6">
        <div
          v-for="session in sessions.slice(0, 4)"
          :key="session.id"
          class="bg-gray-700/40 rounded-xl p-5 border border-gray-600 hover:border-yellow-500/50 hover:bg-gray-700/60 transition group"
        >
          <div class="flex justify-between items-start mb-4">
            <div>
              <h3
                class="text-lg font-bold text-white group-hover:text-yellow-500 transition-colors"
              >
                {{ session.name }}
              </h3>
              <p class="text-gray-400 text-sm line-clamp-1">
                {{ session.description || "No description provided" }}
              </p>
            </div>
            <UBadge
              :color="getStatusColor(session.status)"
              variant="subtle"
              size="xs"
              class="capitalize"
            >
              {{ session.status }}
            </UBadge>
          </div>

          <div class="flex items-center justify-between mt-6">
            <div class="flex items-center gap-2">
              <div class="flex -space-x-2">
                <img
                  v-if="session.gameMaster?.avatar"
                  :src="session.gameMaster.avatar"
                  class="w-6 h-6 rounded-full border border-gray-800"
                  :title="`GM: ${session.gameMaster.name}`"
                />
                <div
                  v-else
                  class="w-6 h-6 rounded-full bg-yellow-500 text-[10px] flex items-center justify-center font-bold text-gray-900 border border-gray-800"
                  title="AI GM"
                >
                  AI
                </div>
              </div>
              <span class="text-xs text-gray-400">
                GM: {{ session.gameMaster?.name || "AI Game Master" }}
              </span>
            </div>
            <UButton
              :to="`/play?session=${session.id}`"
              size="sm"
              color="primary"
              class="px-4"
            >
              Continue
            </UButton>
          </div>
        </div>
      </div>
    </div>

    <!-- Dice roller -->
    <div class="bg-gray-800 rounded-xl p-6 border border-gray-700 shadow-xl">
      <h2 class="text-2xl font-bold text-white mb-6 flex items-center gap-2">
        <span class="i-heroicons-cube text-yellow-500" />
        Quick Dice Roller
      </h2>
      <div class="bg-gray-700/30 p-4 rounded-xl">
        <DiceRoller />
      </div>
    </div>
  </div>
</template>

<script setup>
import DiceRoller from "../components/DiceRoller.vue";

const { user } = useAuth();
const characters = ref([]);
const sessions = ref([]);
const loadingCharacters = ref(true);
const loadingSessions = ref(true);

onMounted(async () => {
  await Promise.all([loadCharacters(), loadSessions()]);
});

async function loadCharacters() {
  try {
    const data = await $fetch("/api/characters");
    characters.value = data.data || [];
  } catch (error) {
    console.error("Failed to load characters:", error);
  } finally {
    loadingCharacters.value = false;
  }
}

async function loadSessions() {
  try {
    const data = await $fetch("/api/sessions");
    sessions.value = data.data || [];
  } catch (error) {
    console.error("Failed to load sessions:", error);
  } finally {
    loadingSessions.value = false;
  }
}

function getStatusColor(status) {
  switch (status) {
    case "active":
      return "green";
    case "pending":
      return "yellow";
    case "paused":
      return "blue";
    case "completed":
      return "gray";
    default:
      return "primary";
  }
}
</script>
