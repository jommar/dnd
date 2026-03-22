<template>
  <div class="bg-gray-800 rounded-xl p-6 mb-8 border border-gray-700 shadow-xl">
    <div
      class="flex justify-between items-center mb-8 border-b border-gray-700 pb-3"
    >
      <h2 class="text-2xl font-bold text-white flex items-center gap-2">
        <span class="i-heroicons-rectangle-group text-yellow-500"></span>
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
</template>

<script setup>
import { ref, onMounted } from "vue";
import { $fetch } from "ofetch";

const sessions = ref([]);
const loadingSessions = ref(true);

onMounted(async () => {
  try {
    const data = await $fetch("/api/sessions");
    sessions.value = data.data || [];
  } catch (error) {
    console.error("Failed to load sessions:", error);
  } finally {
    loadingSessions.value = false;
  }
});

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
