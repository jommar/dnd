<template>
  <div class="max-w-6xl mx-auto">
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-3xl font-bold text-yellow-400">Your Characters</h1>
      <button
        class="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition"
        @click="startCreateCharacter"
      >
        + Create New Character
      </button>
    </div>

    <div v-if="showCharacterForm" class="bg-gray-800 rounded-xl p-6 mb-8">
      <h2 class="text-2xl font-bold text-white mb-4">
        {{ editingCharacterId ? "Edit Character" : "Create New Character" }}
      </h2>
      <form class="space-y-6" @submit.prevent="saveCharacter">
        <div class="grid md:grid-cols-2 gap-4">
          <div>
            <label class="block text-gray-300 mb-2">Character Name</label>
            <input
              v-model="characterForm.name"
              type="text"
              class="w-full p-2 bg-gray-700 border border-gray-600 rounded"
              required
            />
          </div>
          <div>
            <label class="block text-gray-300 mb-2">Race</label>
            <select
              v-model="characterForm.race"
              class="w-full p-2 bg-gray-700 border border-gray-600 rounded"
            >
              <option value="Human">Human</option>
              <option value="Elf">Elf</option>
              <option value="Dwarf">Dwarf</option>
              <option value="Halfling">Halfling</option>
              <option value="Orc">Orc</option>
              <option value="Gnome">Gnome</option>
              <option value="Half-Elf">Half-Elf</option>
              <option value="Half-Orc">Half-Orc</option>
              <option value="Tiefling">Tiefling</option>
              <option value="Dragonborn">Dragonborn</option>
            </select>
          </div>
          <div>
            <label class="block text-gray-300 mb-2">Class</label>
            <select
              v-model="characterForm.class"
              class="w-full p-2 bg-gray-700 border border-gray-600 rounded"
            >
              <option value="Fighter">Fighter</option>
              <option value="Warrior">Warrior</option>
              <option value="Wizard">Wizard</option>
              <option value="Rogue">Rogue</option>
              <option value="Cleric">Cleric</option>
              <option value="Bard">Bard</option>
              <option value="Monk">Monk</option>
              <option value="Paladin">Paladin</option>
              <option value="Sorcerer">Sorcerer</option>
              <option value="Warlock">Warlock</option>
            </select>
          </div>
          <div>
            <label class="block text-gray-300 mb-2">Level</label>
            <input
              v-model="characterForm.level"
              type="number"
              min="1"
              max="20"
              class="w-full p-2 bg-gray-700 border border-gray-600 rounded"
            />
          </div>
        </div>

        <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label class="block text-gray-300 mb-2">Current HP</label>
            <input
              v-model="characterForm.hit_points"
              type="number"
              min="0"
              class="w-full p-2 bg-gray-700 border border-gray-600 rounded"
            />
          </div>
          <div>
            <label class="block text-gray-300 mb-2">Max HP</label>
            <input
              v-model="characterForm.max_hit_points"
              type="number"
              min="1"
              class="w-full p-2 bg-gray-700 border border-gray-600 rounded"
            />
          </div>
          <div>
            <label class="block text-gray-300 mb-2">Armor Class</label>
            <input
              v-model="characterForm.armor_class"
              type="number"
              min="1"
              class="w-full p-2 bg-gray-700 border border-gray-600 rounded"
            />
          </div>
          <div>
            <label class="block text-gray-300 mb-2">Speed</label>
            <input
              v-model="characterForm.speed"
              type="number"
              min="0"
              class="w-full p-2 bg-gray-700 border border-gray-600 rounded"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div v-for="attr in attributes" :key="attr">
            <label class="block text-gray-300 mb-2 text-center">{{
              attr.toUpperCase()
            }}</label>
            <input
              v-model="characterForm[attr]"
              type="number"
              min="1"
              max="30"
              class="w-full p-2 bg-gray-700 border border-gray-600 rounded text-center"
            />
          </div>
        </div>

        <div class="grid md:grid-cols-3 gap-4">
          <div>
            <label class="block text-gray-300 mb-2">Experience (%)</label>
            <input
              v-model="characterForm.experience"
              type="number"
              min="0"
              max="100"
              class="w-full p-2 bg-gray-700 border border-gray-600 rounded"
            />
          </div>
          <div>
            <label class="block text-gray-300 mb-2">Background</label>
            <textarea
              v-model="characterForm.background"
              rows="4"
              class="w-full p-2 bg-gray-700 border border-gray-600 rounded"
            ></textarea>
          </div>
          <div>
            <label class="block text-gray-300 mb-2">Personality</label>
            <textarea
              v-model="characterForm.personality"
              rows="4"
              class="w-full p-2 bg-gray-700 border border-gray-600 rounded"
            ></textarea>
          </div>
          <div>
            <label class="block text-gray-300 mb-2">Appearance</label>
            <textarea
              v-model="characterForm.appearance"
              rows="4"
              class="w-full p-2 bg-gray-700 border border-gray-600 rounded"
            ></textarea>
          </div>
        </div>

        <div class="flex justify-end space-x-4">
          <button
            type="button"
            class="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded"
            @click="cancelCharacterForm"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="savingCharacter"
            class="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded disabled:cursor-not-allowed disabled:bg-blue-900/50"
          >
            {{
              savingCharacter
                ? "Saving..."
                : editingCharacterId
                  ? "Save Changes"
                  : "Create Character"
            }}
          </button>
        </div>
      </form>
    </div>

    <!-- Characters list -->
    <div v-if="loading" class="text-center py-8">
      <div
        class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"
      ></div>
    </div>

    <div
      v-else-if="characters.length === 0"
      class="text-center py-12 bg-gray-800 rounded-xl"
    >
      <div class="text-4xl mb-4">🧙</div>
      <h3 class="text-2xl text-white mb-2">No Characters Yet</h3>
      <p class="text-gray-300 mb-6">
        Create your first character to start your adventure!
      </p>
      <button
        class="px-6 py-3 bg-green-600 hover:bg-green-700 rounded-lg"
        @click="startCreateCharacter"
      >
        Create Your First Character
      </button>
    </div>

    <div v-else class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="character in characters"
        :key="character.id"
        class="bg-gray-800 rounded-xl p-6 hover:bg-gray-750 transition"
      >
        <div class="flex justify-between items-start mb-4">
          <div>
            <h3 class="text-xl font-bold text-white">{{ character.name }}</h3>
            <p class="text-gray-300">
              {{ character.race }} {{ character.class }} - Level
              {{ character.level }}
            </p>
          </div>
          <div class="text-right">
            <div class="text-sm text-gray-400">
              HP: {{ character.hit_points }}/{{ character.max_hit_points }}
            </div>
            <div class="text-sm text-gray-400">
              AC: {{ character.armor_class }}
            </div>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2 mb-4">
          <div v-for="attr in attributes" :key="attr" class="text-center">
            <div class="text-xs text-gray-400">
              {{ attr.slice(0, 3).toUpperCase() }}
            </div>
            <div class="text-lg font-bold text-yellow-400">
              {{ character[attr] }}
            </div>
          </div>
        </div>

        <div class="flex justify-end space-x-2">
          <button
            class="px-3 py-1 bg-yellow-600 hover:bg-yellow-700 rounded text-sm"
            @click="editCharacter(character)"
          >
            Edit
          </button>
          <button
            class="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm"
            @click="deleteCharacter(character)"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const showCharacterForm = ref(false);
const loading = ref(true);
const savingCharacter = ref(false);
const characters = ref([]);
const editingCharacterId = ref("");

const attributes = [
  "strength",
  "dexterity",
  "constitution",
  "intelligence",
  "wisdom",
  "charisma",
];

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
    background: "",
    personality: "",
    appearance: "",
  };
}

const characterForm = ref(createDefaultCharacterForm());

// Fetch characters
onMounted(async () => {
  await loadCharacters();
});

async function loadCharacters() {
  try {
    loading.value = true;
    const data = await $fetch("/api/characters");
    characters.value = data.data || [];
  } catch (error) {
    console.error("Error loading characters:", error);
  } finally {
    loading.value = false;
  }
}

async function saveCharacter() {
  try {
    savingCharacter.value = true;

    if (editingCharacterId.value) {
      await $fetch(`/api/characters/${editingCharacterId.value}`, {
        method: "PUT",
        body: characterForm.value,
      });
    } else {
      await $fetch("/api/characters/create", {
        method: "POST",
        body: characterForm.value,
      });
    }

    cancelCharacterForm();
    await loadCharacters();
  } catch (error) {
    console.error("Error saving character:", error);
    alert(error.data?.message || "Failed to save character");
  } finally {
    savingCharacter.value = false;
  }
}

function startCreateCharacter() {
  editingCharacterId.value = "";
  characterForm.value = createDefaultCharacterForm();
  showCharacterForm.value = true;
}

function cancelCharacterForm() {
  showCharacterForm.value = false;
  editingCharacterId.value = "";
  characterForm.value = createDefaultCharacterForm();
}

function editCharacter(character) {
  editingCharacterId.value = character.id;
  characterForm.value = {
    ...createDefaultCharacterForm(),
    ...character,
  };
  showCharacterForm.value = true;
}

async function deleteCharacter(character) {
  if (!confirm(`Delete ${character.name}? This cannot be undone.`)) return;

  try {
    await $fetch(`/api/characters/${character.id}`, {
      method: "DELETE",
    });
    await loadCharacters();
  } catch (error) {
    console.error("Error deleting character:", error);
    alert("Failed to delete character");
  }
}
</script>
