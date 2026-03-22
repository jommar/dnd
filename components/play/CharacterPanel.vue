<template>
  <div class="bg-gray-800 rounded-xl p-6">
    <h3 class="text-xl font-bold text-white mb-4">Your Character</h3>
    <div v-if="selectedCharacter" class="space-y-3">
      <div class="flex justify-between items-center">
        <div>
          <h4 class="font-bold text-white">{{ selectedCharacter.name }}</h4>
          <p class="text-gray-300 text-sm">
            {{ selectedCharacter.race }} {{ selectedCharacter.class }} - Level
            {{ selectedCharacter.level }}
          </p>
        </div>
        <div class="text-right">
          <div class="text-sm text-gray-400">
            HP: {{ selectedCharacter.hit_points }}/{{
              selectedCharacter.max_hit_points
            }}
          </div>
          <div class="text-sm text-gray-400">
            AC: {{ selectedCharacter.armor_class }}
          </div>
        </div>
      </div>

      <div class="grid grid-cols-3 gap-2">
        <div v-for="attr in attributes" :key="attr" class="text-center">
          <div class="text-xs text-gray-400">
            {{ attr.slice(0, 3).toUpperCase() }}
          </div>
          <div class="text-lg font-bold text-yellow-400">
            {{ selectedCharacter[attr] }}
          </div>
        </div>
      </div>

      <div class="flex flex-wrap gap-2 pt-1">
        <button
          class="rounded bg-yellow-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-yellow-700"
          @click="$emit('edit')"
        >
          Edit Stats
        </button>
      </div>

      <div class="pt-2">
        <select
          :value="selectedCharacterId"
          :disabled="disabled"
          class="w-full p-2 bg-gray-700 border border-gray-600 rounded disabled:cursor-not-allowed disabled:opacity-60"
          @change="$emit('update:selectedCharacterId', $event.target.value)"
        >
          <option value="">Select Character</option>
          <option
            v-for="character in characters"
            :key="character.id"
            :value="character.id"
          >
            {{ character.name }}
          </option>
        </select>
      </div>
    </div>
    <div v-else class="text-center py-4">
      <p class="text-gray-300 mb-4">No character selected</p>
      <NuxtLink
        to="/characters"
        class="px-4 py-2 bg-green-600 hover:bg-green-700 rounded transition"
      >
        Create Character
      </NuxtLink>
    </div>
  </div>
</template>

<script setup>
defineProps({
  selectedCharacter: {
    type: Object,
    default: null,
  },
  selectedCharacterId: {
    type: String,
    default: "",
  },
  characters: {
    type: Array,
    default: () => [],
  },
  attributes: {
    type: Array,
    required: true,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});

defineEmits(["edit", "update:selectedCharacterId"]);
</script>
