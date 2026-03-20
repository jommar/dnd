<template>
  <div class="text-center py-12">
    <h1 class="text-4xl md:text-6xl font-bold text-yellow-400 mb-6">
      D&D Tabletop Game
    </h1>
    <h2 class="text-2xl md:text-3xl text-gray-300 mb-8">
      AI-Powered Adventure Awaits
    </h2>
    
    <div class="max-w-3xl mx-auto bg-gray-800 rounded-xl p-8 mb-10">
      <p class="text-lg text-gray-300 mb-6">
        Welcome to the ultimate Dungeons & Dragons tabletop experience powered by artificial intelligence. 
        Create characters, roll virtual dice, and embark on adventures guided by an intelligent AI Game Master.
      </p>
      
      <div class="grid md:grid-cols-3 gap-6 mb-8">
        <div class="bg-gray-700 p-6 rounded-lg">
          <div class="text-yellow-400 text-2xl mb-2">🎲</div>
          <h3 class="text-xl font-semibold mb-2">Virtual Dice</h3>
          <p class="text-gray-300">Roll any combination of dice with our intuitive dice roller.</p>
        </div>
        <div class="bg-gray-700 p-6 rounded-lg">
          <div class="text-yellow-400 text-2xl mb-2">🧙</div>
          <h3 class="text-xl font-semibold mb-2">AI Game Master</h3>
          <p class="text-gray-300">Powered by OpenRouter AI for dynamic storytelling and NPC interactions.</p>
        </div>
        <div class="bg-gray-700 p-6 rounded-lg">
          <div class="text-yellow-400 text-2xl mb-2">👥</div>
          <h3 class="text-xl font-semibold mb-2">Multiplayer</h3>
          <p class="text-gray-300">Join sessions with friends or discover new adventuring parties.</p>
        </div>
      </div>
      
      <div v-if="!user" class="space-y-4">
        <button @click="login" class="px-8 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-lg font-semibold transition">
          Get Started - Login with Google
        </button>
        <p class="text-gray-400 text-sm">No D&D experience required - our AI will guide you!</p>
      </div>
      <div v-else class="space-y-4">
        <div class="space-x-4">
          <NuxtLink to="/dashboard" class="px-6 py-3 bg-green-600 hover:bg-green-700 rounded-lg text-lg font-semibold transition inline-block">
            Go to Dashboard
          </NuxtLink>
          <NuxtLink to="/characters" class="px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg text-lg font-semibold transition inline-block">
            Create Character
          </NuxtLink>
        </div>
        <p class="text-gray-300">Welcome back, {{ user.display_name }}!</p>
      </div>
    </div>
    
    <div class="text-left max-w-3xl mx-auto">
      <h3 class="text-2xl font-bold text-yellow-400 mb-4">Getting Started</h3>
      <ol class="list-decimal list-inside space-y-3 text-gray-300">
        <li><span class="font-semibold">Login</span> with your Google account</li>
        <li><span class="font-semibold">Create</span> your first character with our simple character creator</li>
        <li><span class="font-semibold">Join</span> a game session or create your own</li>
        <li><span class="font-semibold">Play</span> with the AI Game Master guiding your adventure</li>
        <li><span class="font-semibold">Roll dice</span> with our virtual dice roller</li>
      </ol>
    </div>
  </div>
</template>

<script setup>
const user = ref(null)

const login = () => {
  window.location.href = '/api/auth/google'
}

// Check if user is logged in
onMounted(async () => {
  try {
    const data = await $fetch('/api/auth/me')
    user.value = data.user
  } catch (error) {
    // Not logged in
  }
})
</script>