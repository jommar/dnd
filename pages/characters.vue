<template>
  <div class="max-w-6xl mx-auto">
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-3xl font-bold text-yellow-400">Your Characters</h1>
      <button @click="showCreateForm = true" class="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition">
        + Create New Character
      </button>
    </div>
    
    <!-- Character creation form -->
    <div v-if="showCreateForm" class="bg-gray-800 rounded-xl p-6 mb-8">
      <h2 class="text-2xl font-bold text-white mb-4">Create New Character</h2>
      <form @submit.prevent="createCharacter" class="space-y-4">
        <div class="grid md:grid-cols-2 gap-4">
          <div>
            <label class="block text-gray-300 mb-2">Character Name</label>
            <input v-model="newCharacter.name" type="text" class="w-full p-2 bg-gray-700 border border-gray-600 rounded" required />
          </div>
          <div>
            <label class="block text-gray-300 mb-2">Race</label>
            <select v-model="newCharacter.race" class="w-full p-2 bg-gray-700 border border-gray-600 rounded">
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
            <select v-model="newCharacter.class" class="w-full p-2 bg-gray-700 border border-gray-600 rounded">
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
            <input v-model="newCharacter.level" type="number" min="1" max="20" class="w-full p-2 bg-gray-700 border border-gray-600 rounded" />
          </div>
        </div>
        
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div v-for="attr in attributes" :key="attr">
            <label class="block text-gray-300 mb-2 text-center">{{ attr.toUpperCase() }}</label>
            <input v-model="newCharacter[attr]" type="number" min="1" max="30" class="w-full p-2 bg-gray-700 border border-gray-600 rounded text-center" />
          </div>
        </div>
        
        <div class="flex justify-end space-x-4">
          <button type="button" @click="showCreateForm = false" class="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded">
            Cancel
          </button>
          <button type="submit" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded">
            Create Character
          </button>
        </div>
      </form>
    </div>
    
    <!-- Characters list -->
    <div v-if="loading" class="text-center py-8">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
    </div>
    
    <div v-else-if="characters.length === 0" class="text-center py-12 bg-gray-800 rounded-xl">
      <div class="text-4xl mb-4">🧙</div>
      <h3 class="text-2xl text-white mb-2">No Characters Yet</h3>
      <p class="text-gray-300 mb-6">Create your first character to start your adventure!</p>
      <button @click="showCreateForm = true" class="px-6 py-3 bg-green-600 hover:bg-green-700 rounded-lg">
        Create Your First Character
      </button>
    </div>
    
    <div v-else class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="character in characters" :key="character.id" class="bg-gray-800 rounded-xl p-6 hover:bg-gray-750 transition">
        <div class="flex justify-between items-start mb-4">
          <div>
            <h3 class="text-xl font-bold text-white">{{ character.name }}</h3>
            <p class="text-gray-300">{{ character.race }} {{ character.class }} - Level {{ character.level }}</p>
          </div>
          <div class="text-right">
            <div class="text-sm text-gray-400">HP: {{ character.hit_points }}/{{ character.max_hit_points }}</div>
            <div class="text-sm text-gray-400">AC: {{ character.armor_class }}</div>
          </div>
        </div>
        
        <div class="grid grid-cols-3 gap-2 mb-4">
          <div v-for="attr in attributes" :key="attr" class="text-center">
            <div class="text-xs text-gray-400">{{ attr.slice(0, 3).toUpperCase() }}</div>
            <div class="text-lg font-bold text-yellow-400">{{ character[attr] }}</div>
          </div>
        </div>
        
        <div class="flex justify-end space-x-2">
          <button @click="viewCharacter(character)" class="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm">
            View
          </button>
          <button @click="editCharacter(character)" class="px-3 py-1 bg-yellow-600 hover:bg-yellow-700 rounded text-sm">
            Edit
          </button>
          <button @click="deleteCharacter(character)" class="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm">
            Delete
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const showCreateForm = ref(false)
const loading = ref(true)
const characters = ref([])

const attributes = ['strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma']

const newCharacter = ref({
  name: '',
  race: 'Human',
  class: 'Fighter',
  level: 1,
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
  background: '',
  personality: '',
  appearance: ''
})

// Fetch characters
onMounted(async () => {
  await loadCharacters()
})

async function loadCharacters() {
  try {
    loading.value = true
    const data = await $fetch('/api/characters')
    characters.value = data.data || []
  } catch (error) {
    console.error('Error loading characters:', error)
  } finally {
    loading.value = false
  }
}

async function createCharacter() {
  try {
    await $fetch('/api/characters/create', {
      method: 'POST',
      body: newCharacter.value
    })
    
    showCreateForm.value = false
    resetNewCharacter()
    await loadCharacters()
  } catch (error) {
    console.error('Error creating character:', error)
    alert('Failed to create character')
  }
}

function resetNewCharacter() {
  newCharacter.value = {
    name: '',
    race: 'Human',
    class: 'Fighter',
    level: 1,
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
    background: '',
    personality: '',
    appearance: ''
  }
}

function viewCharacter(character) {
  // Navigate to character detail view
  console.log('View character:', character)
}

function editCharacter(character) {
  // Navigate to edit view
  console.log('Edit character:', character)
}

async function deleteCharacter(character) {
  if (!confirm(`Delete ${character.name}? This cannot be undone.`)) return
  
  try {
    await $fetch(`/api/characters/${character.id}`, {
      method: 'DELETE'
    })
    await loadCharacters()
  } catch (error) {
    console.error('Error deleting character:', error)
    alert('Failed to delete character')
  }
}
</script>