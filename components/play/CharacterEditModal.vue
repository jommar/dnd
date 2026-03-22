<template>
  <div
    v-if="open"
    class="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/80 px-4 py-6"
  >
    <div
      class="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-gray-700 bg-gray-900 p-6 shadow-2xl"
    >
      <div class="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 class="text-2xl font-bold text-white">Edit Character</h2>
          <p class="mt-1 text-sm text-gray-400">
            Update your character sheet without leaving the play screen.
          </p>
        </div>
        <button
          :disabled="saving"
          class="rounded bg-gray-800 px-3 py-2 text-sm text-gray-300 transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
          @click="$emit('cancel')"
        >
          Close
        </button>
      </div>

      <div class="space-y-6">
        <div class="grid md:grid-cols-2 gap-4">
          <div>
            <label class="mb-2 block text-sm text-gray-300"
              >Character Name</label
            >
            <input
              :value="form.name"
              type="text"
              disabled
              class="w-full rounded border border-gray-700 bg-gray-800/60 px-3 py-2 text-gray-400"
            />
          </div>
          <div>
            <label class="mb-2 block text-sm text-gray-300">Race</label>
            <select
              v-model="form.race"
              class="w-full rounded border border-gray-600 bg-gray-800 px-3 py-2 text-white"
            >
              <option v-for="race in raceOptions" :key="race" :value="race">
                {{ race }}
              </option>
            </select>
          </div>
          <div>
            <label class="mb-2 block text-sm text-gray-300">Class</label>
            <select
              v-model="form.class"
              class="w-full rounded border border-gray-600 bg-gray-800 px-3 py-2 text-white"
            >
              <option
                v-for="className in classOptions"
                :key="className"
                :value="className"
              >
                {{ className }}
              </option>
            </select>
          </div>
          <div>
            <label class="mb-2 block text-sm text-gray-300">Level</label>
            <input
              v-model="form.level"
              type="number"
              min="1"
              max="20"
              class="w-full rounded border border-gray-600 bg-gray-800 px-3 py-2 text-white"
            />
          </div>
        </div>

        <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label class="mb-2 block text-sm text-gray-300">Current HP</label>
            <input
              v-model="form.hit_points"
              type="number"
              min="0"
              class="w-full rounded border border-gray-600 bg-gray-800 px-3 py-2 text-white"
            />
          </div>
          <div>
            <label class="mb-2 block text-sm text-gray-300">Max HP</label>
            <input
              v-model="form.max_hit_points"
              type="number"
              min="1"
              class="w-full rounded border border-gray-600 bg-gray-800 px-3 py-2 text-white"
            />
          </div>
          <div>
            <label class="mb-2 block text-sm text-gray-300">Armor Class</label>
            <input
              v-model="form.armor_class"
              type="number"
              min="1"
              class="w-full rounded border border-gray-600 bg-gray-800 px-3 py-2 text-white"
            />
          </div>
          <div>
            <label class="mb-2 block text-sm text-gray-300">Speed</label>
            <input
              v-model="form.speed"
              type="number"
              min="0"
              class="w-full rounded border border-gray-600 bg-gray-800 px-3 py-2 text-white"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div v-for="attr in attributes" :key="attr">
            <label class="mb-2 block text-center text-sm text-gray-300">
              {{ attr.toUpperCase() }}
            </label>
            <input
              v-model="form[attr]"
              type="number"
              min="1"
              max="30"
              class="w-full rounded border border-gray-600 bg-gray-800 px-3 py-2 text-center text-yellow-300"
            />
          </div>
        </div>

        <div class="grid md:grid-cols-2 gap-4">
          <div>
            <label class="mb-2 block text-sm text-gray-300"
              >Experience (%)</label
            >
            <input
              v-model="form.experience"
              type="number"
              min="0"
              max="100"
              class="w-full rounded border border-gray-600 bg-gray-800 px-3 py-2 text-white"
            />
          </div>
        </div>
      </div>

      <div class="mt-6 flex justify-end gap-3">
        <button
          :disabled="saving"
          class="rounded bg-gray-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-600 disabled:cursor-not-allowed disabled:opacity-60"
          @click="$emit('cancel')"
        >
          Cancel
        </button>
        <button
          :disabled="saving"
          class="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-900/50"
          @click="$emit('save', { ...form })"
        >
          {{ saving ? "Saving..." : "Save Stats" }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  saving: {
    type: Boolean,
    default: false,
  },
  character: {
    type: Object,
    default: null,
  },
  attributes: {
    type: Array,
    required: true,
  },
  raceOptions: {
    type: Array,
    required: true,
  },
  classOptions: {
    type: Array,
    required: true,
  },
});

defineEmits(["cancel", "save"]);

const form = ref(createDefaultCharacterForm());

function createDefaultCharacterForm() {
  return {
    name: "",
    race: "Human",
    class: "Fighter",
    level: 1,
    experience: 0,
    strength: 10,
    dexterity: 10,
    constitution: 10,
    intelligence: 10,
    wisdom: 10,
    charisma: 10,
    hit_points: 10,
    max_hit_points: 10,
    armor_class: 10,
    speed: 30,
  };
}

function syncForm() {
  form.value = {
    ...createDefaultCharacterForm(),
    ...(props.character || {}),
  };
}

watch(
  () => [props.open, props.character],
  () => {
    if (props.open) {
      syncForm();
    }
  },
  { immediate: true },
);
</script>
