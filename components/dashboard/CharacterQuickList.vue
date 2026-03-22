<template>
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
          <span class="i-heroicons-arrow-right text-[10px]"></span>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { $fetch } from "ofetch";

const characters = ref([]);
const loadingCharacters = ref(true);

onMounted(async () => {
  try {
    const data = await $fetch("/api/characters");
    characters.value = data.data || [];
  } catch (error) {
    console.error("Failed to load characters:", error);
  } finally {
    loadingCharacters.value = false;
  }
});
</script>
