<template>
  <div class="min-h-screen bg-gray-900 text-white">
    <header class="bg-gray-800 border-b border-gray-700">
      <div class="container mx-auto px-4 py-4">
        <div class="flex justify-between items-center">
          <div class="flex items-center space-x-4">
            <h1 class="text-2xl font-bold text-yellow-400">
              <NuxtLink to="/">D&D Tabletop</NuxtLink>
            </h1>
            <nav class="hidden md:flex space-x-6">
              <NuxtLink to="/dashboard" class="hover:text-yellow-400 transition">Dashboard</NuxtLink>
              <NuxtLink to="/characters" class="hover:text-yellow-400 transition">Characters</NuxtLink>
              <NuxtLink to="/sessions" class="hover:text-yellow-400 transition">Sessions</NuxtLink>
              <NuxtLink to="/play" class="hover:text-yellow-400 transition">Play</NuxtLink>
            </nav>
          </div>
          <div>
            <div v-if="user" class="flex items-center space-x-4">
              <img v-if="user.avatar_url" :src="user.avatar_url" class="w-8 h-8 rounded-full" />
              <span>{{ user.display_name }}</span>
              <button @click="logout" class="px-3 py-1 bg-red-600 hover:bg-red-700 rounded transition">
                Logout
              </button>
            </div>
            <div v-else>
              <button @click="login" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded transition">
                Login with Google
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
    
    <main class="container mx-auto px-4 py-8">
      <slot />
    </main>
    
    <footer class="bg-gray-800 border-t border-gray-700 mt-8 py-6">
      <div class="container mx-auto px-4 text-center text-gray-400">
        <p>D&D Tabletop Game with AI Game Master &copy; 2026</p>
        <p class="text-sm mt-2">Powered by Nuxt 3, MySQL, and OpenRouter AI</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
const user = ref(null)

// In a real implementation, this would use auth state
const login = async () => {
  // Redirect to Google OAuth
  window.location.href = '/api/auth/google'
}

const logout = async () => {
  await $fetch('/api/auth/logout', { method: 'POST' })
  user.value = null
  navigateTo('/')
}

// On mount, check if user is logged in
onMounted(async () => {
  try {
    const data = await $fetch('/api/auth/me')
    user.value = data.user
  } catch (error) {
    // Not logged in
  }
})
</script>

<style scoped>
.router-link-exact-active {
  @apply text-yellow-400 font-semibold;
}
</style>