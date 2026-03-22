<template>
  <div class="dice-roller bg-gray-800 rounded-xl p-6">
    <h3 class="text-xl font-bold text-white mb-4">Dice Roller</h3>

    <div class="mb-6">
      <label class="block text-gray-300 mb-2">Dice Notation</label>
      <div class="flex space-x-2 mb-2">
        <input
          v-model="notation"
          type="text"
          placeholder="e.g., 2d6+3"
          class="flex-1 p-2 bg-gray-700 border border-gray-600 rounded"
          @keyup.enter="rollDice"
        />
        <button
          class="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded transition"
          :disabled="rolling"
          @click="rollDice"
        >
          {{ rolling ? "Rolling..." : "Roll" }}
        </button>
      </div>
      <p class="text-sm text-gray-400">Examples: 1d20, 2d6+3, 4d8-2, 1d100</p>
    </div>

    <!-- Quick roll buttons -->
    <div class="grid grid-cols-3 md:grid-cols-6 gap-2 mb-6">
      <button
        v-for="btn in quickButtons"
        :key="btn.label"
        class="px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm transition"
        @click="quickRoll(btn.notation)"
      >
        {{ btn.label }}
      </button>
    </div>

    <!-- Recent rolls -->
    <div v-if="recentRolls.length > 0">
      <h4 class="text-lg font-semibold text-white mb-2">Recent Rolls</h4>
      <div class="space-y-2">
        <div
          v-for="roll in recentRolls.slice(0, 5)"
          :key="roll.timestamp"
          class="bg-gray-700 p-3 rounded"
        >
          <div class="flex justify-between items-center">
            <div>
              <span class="font-mono text-yellow-400">{{ roll.notation }}</span>
              <span class="text-gray-400 text-sm ml-2">{{ roll.reason }}</span>
            </div>
            <div class="text-right">
              <div class="text-2xl font-bold text-white">{{ roll.total }}</div>
              <div class="text-xs text-gray-400">
                {{ roll.results.join(", ") }}
                <span v-if="roll.modifier !== 0">
                  {{ roll.modifier > 0 ? "+" : "" }}{{ roll.modifier }}
                </span>
              </div>
            </div>
          </div>
          <div class="text-xs text-gray-500 mt-1">
            {{ new Date(roll.timestamp).toLocaleTimeString() }}
          </div>
        </div>
      </div>
    </div>

    <!-- Current roll result -->
    <div v-if="currentRoll" class="mt-6 p-4 bg-gray-700 rounded-lg">
      <div class="text-center">
        <div class="text-sm text-gray-300 mb-1">You rolled:</div>
        <div class="text-4xl font-bold text-yellow-400 mb-2">
          {{ currentRoll.total }}
        </div>
        <div class="text-gray-400">
          {{ currentRoll.count }}d{{ currentRoll.sides }}
          <span v-if="currentRoll.modifier !== 0">
            {{ currentRoll.modifier > 0 ? "+" : "" }}{{ currentRoll.modifier }}
          </span>
          = [{{ currentRoll.results.join(", ") }}]
          <span v-if="currentRoll.modifier !== 0">
            {{ currentRoll.modifier > 0 ? "+" : "" }}{{ currentRoll.modifier }}
          </span>
        </div>
      </div>
    </div>

    <!-- Error message -->
    <div
      v-if="error"
      class="mt-4 p-3 bg-red-900 border border-red-700 rounded text-red-200"
    >
      {{ error }}
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  sessionId: {
    type: String,
    default: "",
  },
  characterId: {
    type: String,
    default: "",
  },
});

const notation = ref("1d20");
const rolling = ref(false);
const currentRoll = ref(null);
const recentRolls = ref([]);
const error = ref("");

const quickButtons = [
  { label: "1d20", notation: "1d20" },
  { label: "2d6", notation: "2d6" },
  { label: "3d6", notation: "3d6" },
  { label: "4d6", notation: "4d6" },
  { label: "1d100", notation: "1d100" },
  { label: "1d12", notation: "1d12" },
];

async function rollDice() {
  if (!notation.value.trim()) {
    error.value = "Please enter dice notation";
    return;
  }

  rolling.value = true;
  error.value = "";

  try {
    const response = await $fetch("/api/gameplay/roll", {
      method: "POST",
      body: {
        notation: notation.value,
        sessionId: props.sessionId || undefined,
        characterId: props.characterId || undefined,
        reason: "Manual roll",
      },
    });

    currentRoll.value = response.data;
    recentRolls.value.unshift(response.data);

    // Keep only last 10 rolls
    if (recentRolls.value.length > 10) {
      recentRolls.value = recentRolls.value.slice(0, 10);
    }
  } catch (err) {
    error.value = err.data?.message || "Failed to roll dice";
    console.error("Dice roll error:", err);
  } finally {
    rolling.value = false;
  }
}

function quickRoll(notationValue) {
  notation.value = notationValue;
  rollDice();
}

// Load recent rolls from localStorage on mount
onMounted(() => {
  try {
    const saved = localStorage.getItem("dnd_recent_rolls");
    if (saved) {
      recentRolls.value = JSON.parse(saved);
    }
  } catch (e) {
    console.error("Failed to load recent rolls:", e);
  }
});

// Save recent rolls to localStorage
watch(
  recentRolls,
  (newRolls) => {
    try {
      localStorage.setItem("dnd_recent_rolls", JSON.stringify(newRolls));
    } catch (e) {
      console.error("Failed to save recent rolls:", e);
    }
  },
  { deep: true },
);
</script>

<style scoped>
.dice-roller {
  min-height: 300px;
}
</style>
