<template>
  <div class="bg-gray-800 rounded-xl p-6 border border-gray-700 shadow-xl">
    <h2 class="text-xl font-bold text-white mb-6 border-b border-gray-700 pb-2">
      Quick Actions
    </h2>
    <div class="space-y-2">
      <UButton
        to="/play"
        color="primary"
        variant="solid"
        block
        icon="i-heroicons-play-circle"
        class="justify-start py-2.5"
      >
        Start Playing
      </UButton>
      <UButton
        to="/sessions"
        color="gray"
        variant="solid"
        block
        icon="i-heroicons-user-group"
        class="justify-start py-2.5"
      >
        Find Sessions
      </UButton>
      <UButton
        to="/characters"
        color="gray"
        variant="solid"
        block
        icon="i-heroicons-user-plus"
        class="justify-start py-2.5"
      >
        Create Character
      </UButton>
    </div>
  </div>
</template>
