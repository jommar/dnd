<template>
  <div class="min-h-screen bg-gray-900 text-white flex flex-col">
    <header
      class="bg-gray-800 border-b border-gray-700 shadow-lg sticky top-0 z-50"
    >
      <div class="container mx-auto px-4 py-3">
        <div class="flex justify-between items-center">
          <div class="flex items-center space-x-6">
            <h1 class="text-2xl font-bold text-yellow-500 tracking-wider">
              <NuxtLink
                to="/"
                class="hover:text-yellow-400 transition flex items-center gap-2"
              >
                <span class="i-heroicons-sparkles text-yellow-500"></span>
                D&D Tabletop
              </NuxtLink>
            </h1>
            <nav class="hidden md:flex space-x-6">
              <NuxtLink
                to="/dashboard"
                class="hover:text-yellow-400 transition flex items-center gap-1"
              >
                <span class="i-heroicons-home text-sm"></span>
                Dashboard
              </NuxtLink>
              <NuxtLink
                to="/characters"
                class="hover:text-yellow-400 transition flex items-center gap-1"
              >
                <span class="i-heroicons-user-group text-sm"></span>
                Characters
              </NuxtLink>
              <NuxtLink
                to="/sessions"
                class="hover:text-yellow-400 transition flex items-center gap-1"
              >
                <span class="i-heroicons-calendar text-sm"></span>
                Sessions
              </NuxtLink>
              <NuxtLink
                to="/play"
                class="hover:text-yellow-400 transition flex items-center gap-1"
              >
                <span class="i-heroicons-play-circle text-sm"></span>
                Play
              </NuxtLink>
            </nav>
          </div>
          <div class="flex items-center gap-4">
            <template v-if="user">
              <div
                class="flex items-center gap-3 bg-gray-700/50 px-3 py-1.5 rounded-full border border-gray-600"
              >
                <img
                  v-if="user.avatar_url"
                  :src="user.avatar_url"
                  class="w-6 h-6 rounded-full border border-yellow-500/50"
                />
                <span class="text-sm font-medium">{{ user.display_name }}</span>
              </div>
              <UButton
                color="red"
                variant="soft"
                size="sm"
                icon="i-heroicons-arrow-left-on-rectangle"
                @click="logout"
              >
                Logout
              </UButton>
            </template>
            <template v-else>
              <UButton
                color="primary"
                variant="solid"
                icon="i-heroicons-globe-alt"
                @click="login"
              >
                Login with Google
              </UButton>
            </template>
          </div>
        </div>
      </div>
    </header>

    <main class="container mx-auto px-4 py-8 flex-grow">
      <slot></slot>
    </main>

    <footer class="bg-gray-800 border-t border-gray-700 mt-auto py-8">
      <div class="container mx-auto px-4 text-center">
        <div class="flex justify-center gap-6 mb-4">
          <NuxtLink to="/play" class="text-gray-400 hover:text-yellow-400"
            >Play Now</NuxtLink
          >
          <NuxtLink
            to="/characters"
            class="text-gray-400 hover:text-yellow-400"
          >
            Characters
          </NuxtLink>
          <NuxtLink to="/sessions" class="text-gray-400 hover:text-yellow-400">
            Join Session
          </NuxtLink>
        </div>
        <p class="text-gray-500">
          D&D Tabletop Game with AI Game Master &copy; 2026
        </p>
        <p class="text-xs text-gray-600 mt-2">
          Powered by Nuxt 3, MySQL, Redis, and OpenRouter AI
        </p>
      </div>
    </footer>
  </div>
</template>

<script setup>
const { user, login, logout, fetchUser } = useAuth();

// Fetch user data on client side only to avoid top-level await in layout
onMounted(() => {
  fetchUser();
});

// Watch for route changes to refresh auth state if needed
const route = useRoute();
watch(
  () => route.path,
  () => {
    fetchUser();
  },
);
</script>

<style scoped>
.router-link-active:not(h1 a) {
  @apply text-yellow-400 font-semibold;
}
</style>
