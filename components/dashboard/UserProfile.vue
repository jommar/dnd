<template>
  <div class="bg-gray-800 rounded-xl p-6 border border-gray-700 shadow-xl">
    <h2 class="text-xl font-bold text-white mb-6 border-b border-gray-700 pb-2">
      Adventurer
    </h2>
    <div v-if="user" class="flex items-center space-x-4">
      <img
        v-if="user.avatar_url"
        :src="user.avatar_url"
        class="w-16 h-16 rounded-full border-2 border-yellow-500/30"
      />
      <div
        v-else
        class="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center text-2xl border-2 border-yellow-500/30"
      >
        👤
      </div>
      <div>
        <p class="text-lg font-bold text-white leading-tight">
          {{ user.display_name }}
        </p>
        <p class="text-gray-400 text-sm truncate max-w-[150px]">
          {{ user.email }}
        </p>
      </div>
    </div>
    <div class="mt-6">
      <UButton
        to="/characters"
        color="primary"
        variant="soft"
        block
        icon="i-heroicons-user-group"
      >
        Manage Characters
      </UButton>
    </div>
  </div>
</template>

<script setup>
import { useAuth } from "@/composables/useAuth";

const { user } = useAuth();
</script>
