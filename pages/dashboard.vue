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
      <UserProfile />

      <!-- Character quick list -->
      <CharacterQuickList />

      <!-- Quick actions -->
      <QuickActions />
    </div>

    <!-- Recent sessions -->
    <RecentSessions />

    <!-- Dice roller -->
    <div class="bg-gray-800 rounded-xl p-6 border border-gray-700 shadow-xl">
      <h2 class="text-2xl font-bold text-white mb-6 flex items-center gap-2">
        <span class="i-heroicons-cube text-yellow-500"></span>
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
import UserProfile from "../components/dashboard/UserProfile.vue";
import CharacterQuickList from "../components/dashboard/CharacterQuickList.vue";
import QuickActions from "../components/dashboard/QuickActions.vue";
import RecentSessions from "../components/dashboard/RecentSessions.vue";
import { ref, onMounted } from "vue";
import { $fetch } from "ofetch";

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
</script>
