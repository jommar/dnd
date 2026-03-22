<template>
  <div class="text-center py-12">
    <h1
      class="text-4xl md:text-6xl font-bold text-yellow-400 mb-6 tracking-tight"
    >
      D&D Tabletop Game
    </h1>
    <h2 class="text-2xl md:text-3xl text-gray-300 mb-12 font-light">
      AI-Powered Adventure Awaits
    </h2>

    <div
      class="max-w-4xl mx-auto bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 md:p-12 mb-12 border border-gray-700 shadow-2xl"
    >
      <p class="text-xl text-gray-300 mb-10 leading-relaxed">
        Welcome to the ultimate Dungeons & Dragons tabletop experience powered
        by artificial intelligence. Create characters, roll virtual dice, and
        embark on adventures guided by an intelligent AI Game Master.
      </p>

      <div class="grid md:grid-cols-3 gap-8 mb-12 text-left">
        <div
          class="bg-gray-700/50 p-6 rounded-xl border border-gray-600 hover:border-yellow-500/50 transition-colors group"
        >
          <div
            class="text-yellow-400 text-3xl mb-4 group-hover:scale-110 transition-transform"
          >
            🎲
          </div>
          <h3 class="text-xl font-bold mb-3 text-white">Virtual Dice</h3>
          <p class="text-gray-400 leading-snug">
            Roll any combination of dice with our intuitive dice roller.
          </p>
        </div>
        <div
          class="bg-gray-700/50 p-6 rounded-xl border border-gray-600 hover:border-yellow-500/50 transition-colors group"
        >
          <div
            class="text-yellow-400 text-3xl mb-4 group-hover:scale-110 transition-transform"
          >
            🧙
          </div>
          <h3 class="text-xl font-bold mb-3 text-white">AI Game Master</h3>
          <p class="text-gray-400 leading-snug">
            Powered by OpenRouter AI for dynamic storytelling and NPC
            interactions.
          </p>
        </div>
        <div
          class="bg-gray-700/50 p-6 rounded-xl border border-gray-600 hover:border-yellow-500/50 transition-colors group"
        >
          <div
            class="text-yellow-400 text-3xl mb-4 group-hover:scale-110 transition-transform"
          >
            👥
          </div>
          <h3 class="text-xl font-bold mb-3 text-white">Multiplayer</h3>
          <p class="text-gray-400 leading-snug">
            Join sessions with friends or discover new adventuring parties.
          </p>
        </div>
      </div>

      <div v-if="!user" class="space-y-6">
        <UButton
          size="xl"
          color="primary"
          variant="solid"
          icon="i-heroicons-globe-alt"
          class="px-10 py-4 text-lg font-bold rounded-xl transform hover:scale-105 transition"
          @click="login"
        >
          Get Started - Login with Google
        </UButton>
        <p class="text-gray-500 text-sm">
          No D&D experience required - our AI will guide you!
        </p>
      </div>
      <div v-else class="space-y-6">
        <div class="flex flex-wrap justify-center gap-4">
          <UButton
            to="/dashboard"
            size="lg"
            color="green"
            variant="solid"
            icon="i-heroicons-home"
            class="px-8 py-3 rounded-lg"
          >
            Go to Dashboard
          </UButton>
          <UButton
            to="/characters"
            size="lg"
            color="purple"
            variant="solid"
            icon="i-heroicons-user-plus"
            class="px-8 py-3 rounded-lg"
          >
            Create Character
          </UButton>
        </div>
        <p class="text-yellow-400 font-medium">
          Welcome back, {{ user.display_name }}!
        </p>
      </div>
    </div>

    <div
      class="text-left max-w-3xl mx-auto bg-gray-800/30 p-8 rounded-xl border border-gray-700/50"
    >
      <h3
        class="text-2xl font-bold text-yellow-500 mb-6 flex items-center gap-2"
      >
        <span class="i-heroicons-list-bullet"></span>
        Getting Started
      </h3>
      <ol class="space-y-4 text-gray-300">
        <li class="flex items-start gap-3">
          <span
            class="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 text-yellow-500 flex items-center justify-center font-bold text-sm"
          >
            1
          </span>
          <span>
            <span class="font-semibold text-white">Login</span>
            with your Google account to save your progress
          </span>
        </li>
        <li class="flex items-start gap-3">
          <span
            class="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 text-yellow-500 flex items-center justify-center font-bold text-sm"
          >
            2
          </span>
          <span>
            <span class="font-semibold text-white">Create</span>
            your first character with our simple character creator
          </span>
        </li>
        <li class="flex items-start gap-3">
          <span
            class="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 text-yellow-500 flex items-center justify-center font-bold text-sm"
          >
            3
          </span>
          <span>
            <span class="font-semibold text-white">Join</span>
            a game session or create your own adventure
          </span>
        </li>
        <li class="flex items-start gap-3">
          <span
            class="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 text-yellow-500 flex items-center justify-center font-bold text-sm"
          >
            4
          </span>
          <span>
            <span class="font-semibold text-white">Play</span>
            with the AI Game Master guiding your unique story
          </span>
        </li>
      </ol>
    </div>
  </div>
</template>

<script setup>
const { user, login } = useAuth();
</script>
