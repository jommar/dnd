<template>
  <div class="max-w-6xl mx-auto">
    <div
      v-if="chatModalOpen"
      class="fixed inset-x-0 bottom-0 top-20 z-40 flex items-center justify-center bg-gray-950/80 px-3 py-4"
    >
      <div class="flex h-full w-full max-w-6xl flex-col rounded-2xl border border-gray-700 bg-gray-900 shadow-2xl">
        <div class="flex items-center justify-between border-b border-gray-800 px-5 py-4">
          <div>
            <h2 class="text-2xl font-bold text-white">Game Chat</h2>
            <p class="mt-1 text-sm text-gray-400">Expanded conversation view for tabletop and tablet play.</p>
          </div>
          <button
            @click="chatModalOpen = false; scrollChatToBottom()"
            class="rounded bg-gray-800 px-3 py-2 text-sm text-gray-300 transition hover:bg-gray-700"
            title="Minimize chat"
            aria-label="Minimize chat"
          >
            ⤡
          </button>
        </div>
        <div class="flex-1 overflow-hidden p-5">
          <div class="h-full">
            <div class="mb-4 flex items-center justify-between">
              <div v-if="!canParticipateInSession" class="rounded border border-amber-700 bg-amber-900/40 px-4 py-3 text-sm text-amber-200">
                Join the session before sending or viewing session chat.
              </div>
              <div v-else-if="!session.isGameMaster" class="rounded border border-blue-800 bg-blue-950/40 px-4 py-3 text-sm text-blue-100">
                Player messages stay in chat until the session GM decides to trigger the AI response.
              </div>
            </div>
            <div class="flex h-[calc(100%-4.5rem)] flex-col">
              <div ref="modalChatContainer" class="chat-messages chat-messages-modal mb-4 flex-1 space-y-3 overflow-y-auto rounded-xl bg-gray-950/70 p-4">
                <div
                  v-for="message in chatMessages"
                  :key="`modal-${message.id}`"
                  :class="[
                    'flex',
                    getMessageAlignment(message)
                  ]"
                >
                  <div
                    :class="[
                      'max-w-[85%] rounded-2xl px-4 py-3 shadow-sm',
                      getMessageBubbleClass(message)
                    ]"
                  >
                    <div class="mb-1 flex items-center justify-between gap-3">
                      <div class="flex items-center gap-2">
                        <span class="text-sm font-bold" :class="getMessageSenderClass(message)">{{ message.sender }}</span>
                        <span class="text-xs text-gray-400">{{ message.time }}</span>
                      </div>
                      <button
                        v-if="message.canDelete"
                        @click="deleteMessage(message)"
                        :disabled="deletingMessageId === message.id"
                        class="rounded bg-gray-900/40 px-2 py-1 text-sm text-gray-300 transition hover:bg-red-900/40 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-60"
                        :title="deletingMessageId === message.id ? 'Deleting message' : 'Delete message'"
                        aria-label="Delete message"
                      >
                        {{ deletingMessageId === message.id ? '...' : '🗑' }}
                      </button>
                    </div>
                  <div
                    v-if="getAiDirective(message)"
                    class="mb-3 rounded-xl border px-3 py-2"
                    :class="getAiDirective(message)?.type === 'roll'
                      ? 'border-amber-400/40 bg-amber-500/10'
                      : 'border-emerald-400/30 bg-emerald-500/10'"
                  >
                    <div class="flex items-start justify-between gap-3">
                      <div>
                        <div
                          class="text-xs font-semibold uppercase tracking-wide"
                          :class="getAiDirective(message)?.type === 'roll' ? 'text-amber-200' : 'text-emerald-200'"
                        >
                          {{ getAiDirective(message)?.type === 'roll' ? 'Roll Required' : 'No Roll' }}
                        </div>
                        <p class="mt-1 text-sm font-medium" :class="getAiDirective(message)?.type === 'roll' ? 'text-amber-50' : 'text-emerald-50'">
                          {{ getAiDirective(message)?.summary }}
                        </p>
                      </div>
                        <button
                          v-if="canRunSuggestedRoll(message)"
                          @click="executeSuggestedRoll(message)"
                          :disabled="rollingMessageId === message.id || !canParticipateInSession || isStreamingAiMessage(message)"
                          class="shrink-0 rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-gray-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {{ rollingMessageId === message.id ? 'Rolling...' : `Roll ${getAiDirective(message)?.notation}` }}
                        </button>
                    </div>
                    <p
                      v-if="getAiDirective(message)?.body"
                      class="mt-3 text-sm leading-6 text-gray-200"
                    >
                      {{ getAiDirective(message)?.body }}
                    </p>
                  </div>
                    <div
                      v-if="hasAiOptions(message)"
                      class="mb-3 rounded-xl border border-gray-700 bg-gray-950/30 p-3"
                    >
                      <div class="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Choose an option
                      </div>
                      <div class="mt-2 space-y-2">
                        <button
                          v-for="option in getAiOptions(message)"
                          :key="option.id"
                          @click="chooseAiOption(message, option)"
                          :disabled="selectingOptionMessageId === message.id || !canParticipateInSession || isStreamingAiMessage(message)"
                          class="w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-sm font-semibold text-white transition hover:border-gray-400 hover:bg-gray-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {{ option.text }}
                        </button>
                      </div>
                    </div>
                    <p
                      v-if="getMessageDisplayText(message)"
                      class="whitespace-pre-wrap text-sm leading-6"
                      :class="getMessageTextClass(message)"
                    >
                      {{ getMessageDisplayText(message) }}
                    </p>
                  </div>
                </div>
              </div>

              <div class="flex flex-wrap gap-2">
                <input
                  v-model="chatInput"
                  type="text"
                  placeholder="Describe what your character says or does..."
                  class="min-w-0 flex-1 rounded-xl border border-gray-600 bg-gray-700 p-3"
                  :disabled="!canParticipateInSession || isChatBusy"
                  @keyup.enter="sendChatMessage"
                />
                <button
                  @click="sendChatMessage"
                  :disabled="!canParticipateInSession || isChatBusy"
                  :class="[
                    'rounded-xl px-5 py-3 font-medium transition',
                    canParticipateInSession && !isChatBusy ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-blue-900/40 text-gray-400 cursor-not-allowed'
                  ]"
                >
                  {{ isChatBusy ? 'Sending...' : 'Send' }}
                </button>
                <button
                  v-if="canTriggerAi"
                  @click="askAI"
                  :disabled="!aiConfigured || !hasPendingPlayerMessages || isChatBusy"
                  :class="[
                    'rounded-xl px-5 py-3 font-medium transition',
                    aiConfigured && hasPendingPlayerMessages && !isChatBusy ? 'bg-emerald-700 hover:bg-emerald-600 text-white' : 'bg-emerald-950/40 text-gray-400 cursor-not-allowed'
                  ]"
                  :title="hasPendingPlayerMessages ? 'Trigger the AI Game Master' : 'Wait for player messages before triggering the AI'"
                >
                  {{ isChatBusy ? 'Thinking...' : 'Trigger AI' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="characterEditMode"
      class="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/80 px-4 py-6"
    >
      <div class="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-gray-700 bg-gray-900 p-6 shadow-2xl">
        <div class="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 class="text-2xl font-bold text-white">Edit Character</h2>
            <p class="mt-1 text-sm text-gray-400">Update your character sheet without leaving the play screen.</p>
          </div>
          <button
            @click="cancelCharacterEdits"
            :disabled="savingCharacter"
            class="rounded bg-gray-800 px-3 py-2 text-sm text-gray-300 transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Close
          </button>
        </div>

        <div class="space-y-6">
          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <label class="mb-2 block text-sm text-gray-300">Character Name</label>
              <input :value="characterForm.name" type="text" disabled class="w-full rounded border border-gray-700 bg-gray-800/60 px-3 py-2 text-gray-400" />
            </div>
            <div>
              <label class="mb-2 block text-sm text-gray-300">Race</label>
              <select v-model="characterForm.race" class="w-full rounded border border-gray-600 bg-gray-800 px-3 py-2 text-white">
                <option v-for="race in raceOptions" :key="race" :value="race">
                  {{ race }}
                </option>
              </select>
            </div>
            <div>
              <label class="mb-2 block text-sm text-gray-300">Class</label>
              <select v-model="characterForm.class" class="w-full rounded border border-gray-600 bg-gray-800 px-3 py-2 text-white">
                <option v-for="className in classOptions" :key="className" :value="className">
                  {{ className }}
                </option>
              </select>
            </div>
            <div>
              <label class="mb-2 block text-sm text-gray-300">Level</label>
              <input v-model="characterForm.level" type="number" min="1" max="20" class="w-full rounded border border-gray-600 bg-gray-800 px-3 py-2 text-white" />
            </div>
          </div>

          <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label class="mb-2 block text-sm text-gray-300">Current HP</label>
              <input v-model="characterForm.hit_points" type="number" min="0" class="w-full rounded border border-gray-600 bg-gray-800 px-3 py-2 text-white" />
            </div>
            <div>
              <label class="mb-2 block text-sm text-gray-300">Max HP</label>
              <input v-model="characterForm.max_hit_points" type="number" min="1" class="w-full rounded border border-gray-600 bg-gray-800 px-3 py-2 text-white" />
            </div>
            <div>
              <label class="mb-2 block text-sm text-gray-300">Armor Class</label>
              <input v-model="characterForm.armor_class" type="number" min="1" class="w-full rounded border border-gray-600 bg-gray-800 px-3 py-2 text-white" />
            </div>
            <div>
              <label class="mb-2 block text-sm text-gray-300">Speed</label>
              <input v-model="characterForm.speed" type="number" min="0" class="w-full rounded border border-gray-600 bg-gray-800 px-3 py-2 text-white" />
            </div>
          </div>

          <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div v-for="attr in attributes" :key="attr">
              <label class="mb-2 block text-center text-sm text-gray-300">{{ attr.toUpperCase() }}</label>
              <input
                v-model="characterForm[attr]"
                type="number"
                min="1"
                max="30"
                class="w-full rounded border border-gray-600 bg-gray-800 px-3 py-2 text-center text-yellow-300"
              />
            </div>
          </div>

          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <label class="mb-2 block text-sm text-gray-300">Experience (%)</label>
              <input v-model="characterForm.experience" type="number" min="0" max="100" class="w-full rounded border border-gray-600 bg-gray-800 px-3 py-2 text-white" />
            </div>
          </div>
        </div>

        <div class="mt-6 flex justify-end gap-3">
          <button
            @click="cancelCharacterEdits"
            :disabled="savingCharacter"
            class="rounded bg-gray-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            @click="saveCharacterEdits"
            :disabled="savingCharacter"
            class="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-900/50"
          >
            {{ savingCharacter ? 'Saving...' : 'Save Stats' }}
          </button>
        </div>
      </div>
    </div>

    <div class="flex justify-between items-center mb-8">
      <h1 class="text-3xl font-bold text-yellow-400">Game Session</h1>
      <div class="flex space-x-2">
        <button @click="toggleChat" class="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded transition">
          {{ showChat ? 'Hide Chat' : 'Show Chat' }}
        </button>
        <button @click="toggleCharacters" class="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded transition">
          {{ showCharacters ? 'Hide Characters' : 'Show Characters' }}
        </button>
      </div>
    </div>
    
    <!-- Session info banner -->
    <div class="bg-gray-800 rounded-xl p-4 mb-6">
      <div class="flex justify-between items-center">
        <div>
          <h2 class="text-xl font-bold text-white">{{ session.name || 'Demo Session' }}</h2>
          <p class="text-gray-300">{{ session.description || 'Welcome to the game!' }}</p>
        </div>
        <div class="text-right">
          <div class="text-sm text-gray-400">Status: 
            <span :class="{
              'px-2 py-1 rounded text-xs': true,
              'bg-yellow-900 text-yellow-200': session.status === 'pending',
              'bg-green-900 text-green-200': session.status === 'active',
              'bg-blue-900 text-blue-200': session.status === 'paused',
              'bg-gray-900 text-gray-200': session.status === 'completed',
            }">
              {{ session.status || 'active' }}
            </span>
          </div>
          <div class="text-sm text-gray-400 mt-1">Players: {{ session.playerCount || 1 }}/{{ session.maxPlayers || 5 }}</div>
        </div>
      </div>
    </div>

    <div
      v-if="showJoinWarning"
      class="mb-6 rounded-xl border border-amber-700 bg-amber-900/40 px-4 py-4 text-amber-100"
    >
      You are viewing this session but have not joined it yet. Join the session from the Sessions page before using chat, dice rolls, or player actions.
      <div class="mt-3 flex flex-wrap gap-3">
        <button
          @click="joinCurrentSession"
          :disabled="joiningSession || !selectedCharacterId"
          :class="[
            'rounded px-4 py-2 text-sm font-medium text-white transition',
            joiningSession || !selectedCharacterId
              ? 'bg-amber-900/50 cursor-not-allowed text-amber-200'
              : 'bg-amber-700 hover:bg-amber-600'
          ]"
        >
          {{ joiningSession ? 'Joining...' : 'Join This Session' }}
        </button>
        <NuxtLink to="/sessions" class="inline-block rounded bg-amber-700 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600 transition">
          Go To Sessions
        </NuxtLink>
      </div>
      <p v-if="!selectedCharacterId" class="mt-3 text-sm text-amber-200">
        Select or create a character first so you can join this session.
      </p>
    </div>
    
    <div class="grid lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-6">
        <!-- Chat area -->
        <div v-if="showChat" class="bg-gray-800 rounded-xl p-6">
          <div class="mb-4 flex items-center justify-between gap-3">
            <h3 class="text-xl font-bold text-white">Game Chat</h3>
            <button
              @click="chatModalOpen = true; scrollChatToBottom()"
              class="rounded bg-gray-700 px-3 py-2 text-sm text-white transition hover:bg-gray-600"
              title="Maximize chat"
              aria-label="Maximize chat"
            >
              ⤢
            </button>
          </div>
          <div v-if="!canParticipateInSession" class="mb-4 rounded border border-amber-700 bg-amber-900/40 px-4 py-3 text-sm text-amber-200">
            Join the session before sending or viewing session chat.
          </div>
          <div v-else-if="!session.isGameMaster" class="mb-4 rounded border border-blue-800 bg-blue-950/40 px-4 py-3 text-sm text-blue-100">
            Player messages stay in chat until the session GM decides to trigger the AI response.
          </div>
          <div ref="inlineChatContainer" class="chat-messages mb-4 space-y-3 min-h-[28rem] max-h-[40rem] overflow-y-auto rounded-xl bg-gray-900/80 p-4">
                <div
                  v-for="message in chatMessages"
                  :key="message.id"
                  :class="[
                    'flex',
                    getMessageAlignment(message)
                  ]"
                >
                  <div
                    :class="[
                      'max-w-[85%] rounded-2xl px-4 py-3 shadow-sm',
                      getMessageBubbleClass(message)
                    ]"
                  >
                    <div class="mb-1 flex items-center justify-between gap-3">
                  <div class="flex items-center gap-2">
                    <span class="text-sm font-bold" :class="getMessageSenderClass(message)">{{ message.sender }}</span>
                    <span class="text-xs text-gray-400">{{ message.time }}</span>
                  </div>
                  <button
                    v-if="message.canDelete"
                    @click="deleteMessage(message)"
                    :disabled="deletingMessageId === message.id"
                    class="rounded bg-gray-900/40 px-2 py-1 text-sm text-gray-300 transition hover:bg-red-900/40 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-60"
                    :title="deletingMessageId === message.id ? 'Deleting message' : 'Delete message'"
                    aria-label="Delete message"
                >
                  {{ deletingMessageId === message.id ? '...' : '🗑' }}
                  </button>
                    </div>
                    <div
                      v-if="getAiDirective(message)"
                      class="mb-3 rounded-xl border px-3 py-2"
                      :class="getAiDirective(message)?.type === 'roll'
                        ? 'border-amber-400/40 bg-amber-500/10'
                        : 'border-emerald-400/30 bg-emerald-500/10'"
                    >
                  <div class="flex items-start justify-between gap-3">
                    <div>
                      <div
                        class="text-xs font-semibold uppercase tracking-wide"
                        :class="getAiDirective(message)?.type === 'roll' ? 'text-amber-200' : 'text-emerald-200'"
                      >
                        {{ getAiDirective(message)?.type === 'roll' ? 'Roll Required' : 'No Roll' }}
                      </div>
                      <p class="mt-1 text-sm font-medium" :class="getAiDirective(message)?.type === 'roll' ? 'text-amber-50' : 'text-emerald-50'">
                        {{ getAiDirective(message)?.summary }}
                      </p>
                    </div>
                    <button
                      v-if="canRunSuggestedRoll(message)"
                      @click="executeSuggestedRoll(message)"
                      :disabled="rollingMessageId === message.id || !canParticipateInSession"
                      class="shrink-0 rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-gray-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {{ rollingMessageId === message.id ? 'Rolling...' : `Roll ${getAiDirective(message)?.notation}` }}
                    </button>
                  </div>
                    </div>
                    <div
                      v-if="hasAiOptions(message)"
                      class="mb-3 rounded-xl border border-gray-700 bg-gray-900/30 p-3"
                    >
                      <div class="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Choose an option
                      </div>
                      <div class="mt-2 space-y-2">
                        <button
                          v-for="option in getAiOptions(message)"
                          :key="option.id"
                          @click="chooseAiOption(message, option)"
                          :disabled="selectingOptionMessageId === message.id || !canParticipateInSession"
                          class="w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-sm font-semibold text-white transition hover:border-gray-400 hover:bg-gray-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {{ option.text }}
                        </button>
                      </div>
                    </div>
                    <p
                      v-if="getMessageDisplayText(message)"
                      class="whitespace-pre-wrap text-sm leading-6"
                      :class="getMessageTextClass(message)"
                    >
                      {{ getMessageDisplayText(message) }}
                    </p>
              </div>
            </div>
          </div>
          
          <div class="flex flex-wrap gap-2">
            <input 
              v-model="chatInput" 
              type="text" 
              placeholder="Describe what your character says or does..."
              class="min-w-0 flex-1 rounded-xl border border-gray-600 bg-gray-700 p-3"
              :disabled="!canParticipateInSession || isChatBusy"
              @keyup.enter="sendChatMessage"
            />
            <button 
              @click="sendChatMessage" 
              :disabled="!canParticipateInSession || isChatBusy"
              :class="[
                'rounded-xl px-5 py-3 font-medium transition',
                canParticipateInSession && !isChatBusy ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-blue-900/40 text-gray-400 cursor-not-allowed'
              ]"
            >
              {{ isChatBusy ? 'Sending...' : 'Send' }}
            </button>
            <button
              v-if="canTriggerAi"
              @click="askAI"
              :disabled="!aiConfigured || !hasPendingPlayerMessages || isChatBusy"
              :class="[
                'rounded-xl px-5 py-3 font-medium transition',
                aiConfigured && hasPendingPlayerMessages && !isChatBusy ? 'bg-emerald-700 hover:bg-emerald-600 text-white' : 'bg-emerald-950/40 text-gray-400 cursor-not-allowed'
              ]"
              :title="hasPendingPlayerMessages ? 'Trigger the AI Game Master' : 'Wait for player messages before triggering the AI'"
            >
              {{ isChatBusy ? 'Thinking...' : 'Trigger AI' }}
            </button>
          </div>
        </div>

        <!-- Game map/description area -->
        <div class="bg-gray-800 rounded-xl p-6">
          <h3 class="text-xl font-bold text-white mb-4">Game Scene</h3>
          <div class="bg-gray-900 rounded-lg p-6 min-h-[240px] flex items-center justify-center">
            <div class="text-center">
              <div class="text-6xl mb-4">🏰</div>
              <p class="text-gray-300 mb-4">You stand before the ancient gates of Castle Ravenloft. The moon casts eerie shadows across the courtyard.</p>
              <p class="text-yellow-400 italic">"The wind whispers warnings in a language you don't understand. What do you do?"</p>
            </div>
          </div>
        </div>
      </div>
      
      <div class="space-y-6">
        <!-- Character info -->
        <div v-if="showCharacters" class="bg-gray-800 rounded-xl p-6">
          <h3 class="text-xl font-bold text-white mb-4">Your Character</h3>
          <div v-if="selectedCharacter" class="space-y-3">
            <div class="flex justify-between items-center">
              <div>
                <h4 class="font-bold text-white">{{ selectedCharacter.name }}</h4>
                <p class="text-gray-300 text-sm">{{ selectedCharacter.race }} {{ selectedCharacter.class }} - Level {{ selectedCharacter.level }}</p>
              </div>
              <div class="text-right">
                <div class="text-sm text-gray-400">HP: {{ selectedCharacter.hit_points }}/{{ selectedCharacter.max_hit_points }}</div>
                <div class="text-sm text-gray-400">AC: {{ selectedCharacter.armor_class }}</div>
              </div>
            </div>
            
            <div class="grid grid-cols-3 gap-2">
              <div v-for="attr in attributes" :key="attr" class="text-center">
                <div class="text-xs text-gray-400">{{ attr.slice(0, 3).toUpperCase() }}</div>
                <div class="text-lg font-bold text-yellow-400">{{ selectedCharacter[attr] }}</div>
              </div>
            </div>

            <div class="flex flex-wrap gap-2 pt-1">
              <button
                @click="startCharacterEditing"
                class="rounded bg-yellow-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-yellow-700"
              >
                Edit Stats
              </button>
            </div>
            
            <div class="pt-2">
              <select v-model="selectedCharacterId" :disabled="characterEditMode || savingCharacter" class="w-full p-2 bg-gray-700 border border-gray-600 rounded disabled:cursor-not-allowed disabled:opacity-60">
                <option value="">Select Character</option>
                <option v-for="character in characters" :key="character.id" :value="character.id">
                  {{ character.name }}
                </option>
              </select>
            </div>
          </div>
          <div v-else class="text-center py-4">
            <p class="text-gray-300 mb-4">No character selected</p>
            <NuxtLink to="/characters" class="px-4 py-2 bg-green-600 hover:bg-green-700 rounded transition">
              Create Character
            </NuxtLink>
          </div>
        </div>

        <!-- Dice roller -->
        <div :class="['bg-gray-800 rounded-xl p-6', !canParticipateInSession ? 'opacity-60' : '']">
          <h3 class="text-xl font-bold text-white mb-4">Dice Roller</h3>
          <div v-if="!canParticipateInSession" class="mb-4 rounded border border-amber-700 bg-amber-900/40 px-4 py-3 text-sm text-amber-200">
            Join the session before rolling dice for this game.
          </div>
          <DiceRoller v-else :session-id="sessionId" :character-id="selectedCharacterId" />
        </div>

        <!-- Action buttons -->
        <div class="bg-gray-800 rounded-xl p-6">
          <h3 class="text-xl font-bold text-white mb-4">Actions</h3>
          <div v-if="!aiConfigured" class="mb-4 rounded border border-amber-700 bg-amber-900/40 px-4 py-3 text-sm text-amber-200">
            AI Game Master is not configured. Set `OPENROUTER_API_KEY` in `.env` and restart the app.
          </div>
          <div class="grid grid-cols-2 gap-2">
            <button @click="performAction('move')" :disabled="!canParticipateInSession" class="p-3 bg-gray-700 hover:bg-gray-600 rounded transition">
              <div class="text-center">
                <div class="text-2xl mb-1">🚶</div>
                <div class="text-sm text-gray-300">Move</div>
              </div>
            </button>
            <button @click="performAction('attack')" :disabled="!canParticipateInSession" class="p-3 bg-gray-700 hover:bg-gray-600 rounded transition">
              <div class="text-center">
                <div class="text-2xl mb-1">⚔️</div>
                <div class="text-sm text-gray-300">Attack</div>
              </div>
            </button>
            <button @click="performAction('cast')" :disabled="!canParticipateInSession" class="p-3 bg-gray-700 hover:bg-gray-600 rounded transition">
              <div class="text-center">
                <div class="text-2xl mb-1">✨</div>
                <div class="text-sm text-gray-300">Cast</div>
              </div>
            </button>
            <button @click="performAction('interact')" :disabled="!canParticipateInSession" class="p-3 bg-gray-700 hover:bg-gray-600 rounded transition">
              <div class="text-center">
                <div class="text-2xl mb-1">🤝</div>
                <div class="text-sm text-gray-300">Interact</div>
              </div>
            </button>
            <button
              :disabled="!aiConfigured || !canTriggerAi || isChatBusy"
              :class="[
                'p-3 rounded transition col-span-2',
                aiConfigured && canTriggerAi && !isChatBusy ? 'bg-gray-700/60 text-gray-300' : 'bg-gray-700/50 text-gray-500 cursor-not-allowed'
              ]"
            >
              <div class="text-center">
                <div class="text-2xl mb-1">🤖</div>
                <div class="text-sm text-gray-300">{{ canTriggerAi ? 'Use the Trigger AI button in chat to respond to the full conversation.' : 'GM Only: Trigger AI' }}</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import DiceRoller from '../components/DiceRoller.vue'

const route = useRoute()
const runtimeConfig = useRuntimeConfig()
const showChat = ref(true)
const showCharacters = ref(true)
const chatModalOpen = ref(false)
const chatInput = ref('')
const selectedCharacterId = ref('')
const characters = ref([])
const selectedCharacter = ref(null)
const inlineChatContainer = ref(null)
const modalChatContainer = ref(null)
const characterEditMode = ref(false)
const savingCharacter = ref(false)
const characterForm = ref(createDefaultCharacterForm())
const messageRefreshHandle = ref(null)
const messagesLoading = ref(false)
const sendingMessage = ref(false)
const aiStreaming = ref(false)
const deletingMessageId = ref('')
const rollingMessageId = ref('')
const selectingOptionMessageId = ref('')
const joiningSession = ref(false)
const sessionAccessChecked = ref(false)
const sessionLoadFailed = ref(false)
const attemptedStoredJoin = ref(false)
const cleanedTextCache = ref({})
const sessionId = computed(() => {
  const value = route.query.session
  return typeof value === 'string' ? value : ''
})
const aiConfigured = computed(() => Boolean(runtimeConfig.public.aiConfigured))
const canParticipateInSession = computed(() => Boolean(session.value.isPlayer || session.value.isGameMaster))
const canTriggerAi = computed(() => Boolean(session.value.isGameMaster))
const isChatBusy = computed(() => Boolean(sendingMessage.value || aiStreaming.value))
const hasPendingPlayerMessages = computed(() => {
  for (let index = chatMessages.value.length - 1; index >= 0; index -= 1) {
    const message = chatMessages.value[index]

    if (message.senderType === 'gm' || message.messageType === 'gm_narrative') {
      return false
    }

    if (
      message.senderType === 'player' &&
      (
        message.messageType === 'chat' ||
        message.messageType === 'action' ||
        message.messageType === 'dice_roll'
      )
    ) {
      return true
    }
  }

  return false
})
const hasStreamingAiMessage = computed(() => chatMessages.value.some(message => message.metadata?.streaming))
const showJoinWarning = computed(() => (
  Boolean(sessionId.value) &&
  sessionAccessChecked.value &&
  !canParticipateInSession.value
))

const attributes = ['strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma']

const session = ref({
  name: 'Castle Ravenloft Adventure',
  description: 'A spooky adventure in the lands of Barovia',
  status: 'active',
  playerCount: 3,
  maxPlayers: 5,
  membershipCharacterId: null,
  isPlayer: false,
  isGameMaster: false,
})

const chatMessages = ref([])
const JOINED_SESSIONS_KEY = 'dnd_joined_sessions'
const raceOptions = [
  'Human',
  'Elf',
  'Dwarf',
  'Halfling',
  'Orc',
  'Gnome',
  'Half-Elf',
  'Half-Orc',
  'Tiefling',
  'Dragonborn',
]
const classOptions = [
  'Fighter',
  'Warrior',
  'Wizard',
  'Rogue',
  'Cleric',
  'Bard',
  'Monk',
  'Paladin',
  'Sorcerer',
  'Warlock',
]
const QUICK_ROLL_OPTIONS = ['1d20', '2d6', '3d6', '4d6', '1d100', '1d12']
const PLAYER_MESSAGE_STYLES = [
  {
    bubble: 'bg-sky-600/90 border border-sky-400/40',
    sender: 'text-sky-100',
    text: 'text-sky-50',
  },
  {
    bubble: 'bg-rose-600/90 border border-rose-400/40',
    sender: 'text-rose-100',
    text: 'text-rose-50',
  },
  {
    bubble: 'bg-amber-600/90 border border-amber-400/40',
    sender: 'text-amber-100',
    text: 'text-amber-50',
  },
  {
    bubble: 'bg-violet-600/90 border border-violet-400/40',
    sender: 'text-violet-100',
    text: 'text-violet-50',
  },
  {
    bubble: 'bg-cyan-600/90 border border-cyan-400/40',
    sender: 'text-cyan-100',
    text: 'text-cyan-50',
  },
  {
    bubble: 'bg-fuchsia-600/90 border border-fuchsia-400/40',
    sender: 'text-fuchsia-100',
    text: 'text-fuchsia-50',
  },
]

function createDefaultCharacterForm() {
  return {
    name: '',
    race: 'Human',
    class: 'Fighter',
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
  }
}

function getStoredJoinedSessions() {
  try {
    return JSON.parse(localStorage.getItem(JOINED_SESSIONS_KEY) || '{}')
  } catch {
    return {}
  }
}

function getStoredJoinedCharacterId(targetSessionId) {
  if (!import.meta.client || !targetSessionId) return ''
  const joinedSessions = getStoredJoinedSessions()
  return joinedSessions[targetSessionId] || ''
}

function storeJoinedCharacterId(targetSessionId, characterId) {
  if (!import.meta.client || !targetSessionId || !characterId) return
  const joinedSessions = getStoredJoinedSessions()
  joinedSessions[targetSessionId] = characterId
  localStorage.setItem(JOINED_SESSIONS_KEY, JSON.stringify(joinedSessions))
}

function clearStoredJoinedCharacterId(targetSessionId) {
  if (!import.meta.client || !targetSessionId) return
  const joinedSessions = getStoredJoinedSessions()
  delete joinedSessions[targetSessionId]
  localStorage.setItem(JOINED_SESSIONS_KEY, JSON.stringify(joinedSessions))
}

function startMessageRefresh() {
  if (messageRefreshHandle.value) {
    window.clearInterval(messageRefreshHandle.value)
  }

  if (sessionId.value && canParticipateInSession.value) {
    messageRefreshHandle.value = window.setInterval(() => {
      loadMessages(false, { autoScroll: aiStreaming.value || hasStreamingAiMessage.value })
    }, aiStreaming.value || hasStreamingAiMessage.value ? 500 : 3000)
  }
}

function stopMessageRefresh() {
  if (messageRefreshHandle.value) {
    window.clearInterval(messageRefreshHandle.value)
    messageRefreshHandle.value = null
  }
}

// Fetch characters on mount
onMounted(async () => {
  await Promise.all([
    loadCharacters(),
    loadSession(),
  ])

  if (!canParticipateInSession.value) {
    const storedCharacterId = getStoredJoinedCharacterId(sessionId.value)
    if (storedCharacterId && !attemptedStoredJoin.value) {
      attemptedStoredJoin.value = true
      if (characters.value.some(character => character.id === storedCharacterId)) {
        selectedCharacterId.value = storedCharacterId
      }
      await joinCurrentSession(true)
    }
  }

  if (canParticipateInSession.value) {
    await loadMessages(true, { autoScroll: true })
  }

  startMessageRefresh()
})

onBeforeUnmount(() => {
  stopMessageRefresh()
})

watch([aiStreaming, hasStreamingAiMessage, canParticipateInSession, sessionId], () => {
  if (sessionId.value && canParticipateInSession.value) {
    startMessageRefresh()
  } else {
    stopMessageRefresh()
  }
})

async function loadCharacters() {
  try {
    const data = await $fetch('/api/characters')
    characters.value = data.data || []
    applyPreferredCharacterSelection()
  } catch (error) {
    console.error('Failed to load characters:', error)
  }
}

async function loadSession() {
  if (!sessionId.value) {
    sessionAccessChecked.value = true
    return
  }

  try {
    sessionLoadFailed.value = false
    const response = await $fetch(`/api/sessions/${sessionId.value}`)
    session.value = response.data
    applyPreferredCharacterSelection()
  } catch (error) {
    sessionLoadFailed.value = true
    console.error('Failed to load session:', error)
    chatMessages.value.unshift({
      id: Date.now(),
      sender: 'System',
      text: 'Unable to load the selected session. Using demo session details instead.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    })
  } finally {
    sessionAccessChecked.value = true
  }
}

async function loadMessages(showLoading = true, { autoScroll = false } = {}) {
  if (!sessionId.value || !canParticipateInSession.value) {
    chatMessages.value = []
    return
  }

  try {
    if (showLoading) {
      messagesLoading.value = true
    }

    const response = await $fetch(`/api/sessions/${sessionId.value}/messages`)
    const newMessages = response.data || []
    
    // During AI streaming, filter out server streaming messages
    // We only want to show the client-side streaming message for real-time updates
    const filteredNewMessages = aiStreaming.value 
      ? newMessages.filter(msg => !(isAiMessage(msg) && isStreamingAiMessage(msg)))
      : newMessages
    
    // Merge new messages with existing messages to avoid duplicates
    // Create a map of existing messages by ID for quick lookup
    const existingMessagesMap = new Map()
    chatMessages.value.forEach(msg => {
      if (msg.id) {
        existingMessagesMap.set(msg.id, msg)
      }
    })
    
    // Merge messages: update existing ones, add new ones
    const mergedMessages = []
    const seenIds = new Set()
    
    // First, add all filtered new messages (these are the most up-to-date from server)
    for (const newMsg of filteredNewMessages) {
      if (newMsg.id && !seenIds.has(newMsg.id)) {
        mergedMessages.push(newMsg)
        seenIds.add(newMsg.id)
      }
    }
    
    // Then add any existing messages that weren't in the new data
    for (const existingMsg of chatMessages.value) {
      if (existingMsg.id && !seenIds.has(existingMsg.id)) {
        mergedMessages.push(existingMsg)
        seenIds.add(existingMsg.id)
      }
    }
    
    // Sort by sequenceId, timestamp, or ID to maintain order
    mergedMessages.sort((a, b) => {
      // Try to sort by sequenceId if available (most reliable)
      if (a.sequenceId !== undefined && b.sequenceId !== undefined) {
        return a.sequenceId - b.sequenceId
      }
      // Fall back to timestamp
      if (a.createdAt && b.createdAt) {
        return new Date(a.createdAt) - new Date(b.createdAt)
      }
      // Fall back to ID comparison
      if (a.id && b.id) {
        return a.id.localeCompare(b.id)
      }
      return 0
    })
    
    chatMessages.value = mergedMessages
    if (autoScroll) {
      scrollChatToBottom()
    }
  } catch (error) {
    console.error('Failed to load messages:', error)
  } finally {
    if (showLoading) {
      messagesLoading.value = false
    }
  }
}

async function joinCurrentSession(silent = false) {
  if (!sessionId.value) return

  if (!selectedCharacterId.value) {
    if (!silent) {
      alert('Select or create a character before joining this session.')
    }
    return
  }

  try {
    joiningSession.value = true
    const response = await $fetch(`/api/sessions/${sessionId.value}/join`, {
      method: 'POST',
      body: {
        characterId: selectedCharacterId.value,
      },
    })

    session.value = {
      ...session.value,
      isPlayer: true,
      membershipCharacterId: response.data?.characterId || selectedCharacterId.value,
      membershipCharacterName: selectedCharacter.value?.name || session.value.membershipCharacterName || null,
      playerCount: response.data?.playerCount ?? session.value.playerCount,
    }
    sessionAccessChecked.value = true
    sessionLoadFailed.value = false
    storeJoinedCharacterId(sessionId.value, session.value.membershipCharacterId || selectedCharacterId.value)
    applyPreferredCharacterSelection()

    await loadMessages(true, { autoScroll: true })
    startMessageRefresh()
  } catch (error) {
    console.error('Failed to join session from play screen:', error)
    if (!silent) {
      alert(error.data?.message || error.message || 'Failed to join session')
    }
  } finally {
    joiningSession.value = false
  }
}

function applyPreferredCharacterSelection() {
  if (characters.value.length === 0) {
    selectedCharacter.value = null
    selectedCharacterId.value = ''
    characterEditMode.value = false
    characterForm.value = createDefaultCharacterForm()
    return
  }

  const membershipCharacterId = session.value.membershipCharacterId
  const preferredCharacter =
    (membershipCharacterId && characters.value.find(character => character.id === membershipCharacterId)) ||
    characters.value.find(character => character.id === selectedCharacterId.value) ||
    characters.value[0]

  selectedCharacterId.value = preferredCharacter?.id || ''
  selectedCharacter.value = preferredCharacter || null
  if (!characterEditMode.value) {
    syncCharacterFormFromSelection()
  }
}

watch(selectedCharacterId, (newId) => {
  selectedCharacter.value = characters.value.find(c => c.id === newId) || null
  if (!characterEditMode.value) {
    syncCharacterFormFromSelection()
  }
})

function syncCharacterFormFromSelection() {
  characterForm.value = {
    ...createDefaultCharacterForm(),
    ...(selectedCharacter.value || {}),
  }
}

function startCharacterEditing() {
  if (!selectedCharacter.value) return
  syncCharacterFormFromSelection()
  characterEditMode.value = true
}

function cancelCharacterEdits() {
  characterEditMode.value = false
  syncCharacterFormFromSelection()
}

async function saveCharacterEdits() {
  if (!selectedCharacter.value?.id) return

  try {
    savingCharacter.value = true
    const response = await $fetch(`/api/characters/${selectedCharacter.value.id}`, {
      method: 'PUT',
      body: characterForm.value,
    })

    const updatedCharacter = response.data
    characters.value = characters.value.map(character => (
      character.id === updatedCharacter.id ? updatedCharacter : character
    ))
    selectedCharacter.value = updatedCharacter
    characterForm.value = {
      ...createDefaultCharacterForm(),
      ...updatedCharacter,
    }
    characterEditMode.value = false
  } catch (error) {
    console.error('Failed to save character from play screen:', error)
    alert(error.data?.message || error.message || 'Failed to save character')
  } finally {
    savingCharacter.value = false
  }
}

async function deleteMessage(message) {
  if (!message?.id || deletingMessageId.value) return

  try {
    deletingMessageId.value = message.id
    await $fetch(`/api/sessions/${sessionId.value}/messages`, {
      method: 'DELETE',
      body: {
        messageId: message.id,
      },
    })
    chatMessages.value = chatMessages.value.filter(existingMessage => existingMessage.id !== message.id)
  } catch (error) {
    console.error('Failed to delete message:', error)
    alert(error.data?.message || error.message || 'Failed to delete message')
  } finally {
    deletingMessageId.value = ''
  }
}

function getPlayerSenderName() {
  return selectedCharacter.value?.name?.trim() || 'You'
}

function getPlayerMessageStyle(message) {
  const senderName = message.sender || 'Player'
  let hash = 0

  for (let index = 0; index < senderName.length; index += 1) {
    hash = ((hash << 5) - hash) + senderName.charCodeAt(index)
    hash |= 0
  }

  return PLAYER_MESSAGE_STYLES[Math.abs(hash) % PLAYER_MESSAGE_STYLES.length]
}

function isAiMessage(message) {
  return message.senderType === 'gm' || message.messageType === 'gm_narrative' || message.sender === 'AI Game Master'
}

function isHumanMessage(message) {
  return message.senderType === 'player'
}

function isStreamingAiMessage(message) {
  return Boolean(message.metadata?.streaming)
}

function getMessageAlignment(message) {
  if (isHumanMessage(message)) return 'justify-end'
  return 'justify-start'
}

function getMessageBubbleClass(message) {
  if (isHumanMessage(message)) {
    return getPlayerMessageStyle(message).bubble
  }

  if (isAiMessage(message)) {
    if (isStreamingAiMessage(message)) {
      return 'bg-amber-900/80 border border-amber-500/40 shadow-xl'
    }
    return 'bg-emerald-900/70 border border-emerald-500/30'
  }

  return 'bg-gray-700 border border-gray-600'
}

function getMessageSenderClass(message) {
  if (isHumanMessage(message)) return getPlayerMessageStyle(message).sender
  if (isAiMessage(message)) return isStreamingAiMessage(message) ? 'text-amber-200' : 'text-emerald-200'
  return 'text-white'
}

function getMessageTextClass(message) {
  if (isHumanMessage(message)) return getPlayerMessageStyle(message).text
  if (isAiMessage(message)) return isStreamingAiMessage(message) ? 'text-amber-50' : 'text-emerald-50'
  return 'text-gray-200'
}

function parseAiDirective(text) {
  if (typeof text !== 'string') return null

  const normalized = text.trim()
  if (!normalized) return null

  const rollMatch = normalized.match(/^ROLL REQUIRED:\s*(.+)$/is)
  if (rollMatch) {
    const remainder = rollMatch[1].trim()
    const [summaryLine, ...bodyLines] = remainder.split('\n')
    const summary = summaryLine.trim()
    const notation = QUICK_ROLL_OPTIONS.find(option => new RegExp(`\\b${option}\\b`, 'i').test(summary))
    return {
      type: 'roll',
      summary,
      notation: notation || '',
      body: bodyLines.join('\n').trim(),
    }
  }

  const noRollMatch = normalized.match(/^NO ROLL:\s*(.+)$/is)
  if (noRollMatch) {
    const remainder = noRollMatch[1].trim()
    const [summaryLine, ...bodyLines] = remainder.split('\n')
    return {
      type: 'no-roll',
      summary: summaryLine.trim(),
      notation: '',
      body: bodyLines.join('\n').trim(),
    }
  }

  return null
}

const OPTION_LINE_REGEX = /^(?:Option\s*\d+[:\.\)]|[0-9]+[\.\)]|[A-Z][\)\.])\s*(.+)$/i
const JSON_BLOCK_REGEX = /\r?\n---JSON---\r?\n/

function parseAiOptionsFromText(text, messageId) {
  if (!text) return []

  const matches = []
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
  for (const line of lines) {
    const match = line.match(OPTION_LINE_REGEX)
    if (match && match[1]) {
      const trimmed = match[1].trim()
      if (trimmed) matches.push(trimmed)
    }
  }

  if (matches.length < 2) {
    return []
  }

  return matches.map((optionText, index) => ({
    id: `${messageId}-choice-${index}`,
    text: optionText,
  }))
}

function removeOptionsFromText(text) {
  if (!text) return text
  
  const lines = text.split(/\r?\n/)
  const filteredLines = []
  
  for (const line of lines) {
    const trimmedLine = line.trim()
    if (!trimmedLine) {
      filteredLines.push(line)
      continue
    }
    
    const match = trimmedLine.match(OPTION_LINE_REGEX)
    if (!match) {
      filteredLines.push(line)
    }
  }
  
  return filteredLines.join('\n').trim()
}

function stripJsonPayload(text) {
  if (!text) return ''
  const match = text.match(JSON_BLOCK_REGEX)
  if (match && match.index != null) {
    return text.slice(0, match.index).trim()
  }
  return text.trim()
}

function getStructuredDirective(message) {
  const structured = message.metadata?.structured
  if (!structured) return null

  if (structured.needsRoll) {
    return {
      type: 'roll',
      summary: structured.rollInstruction || '',
      notation: QUICK_ROLL_OPTIONS.find(option => structured.rollInstruction?.includes(option)) || '',
      body: structured.narration || '',
    }
  }

  if (structured.narration) {
    return {
      type: 'no-roll',
      summary: summarizeNarration(structured.narration) || 'No roll required',
      notation: '',
      body: structured.narration,
    }
  }

  return null
}

function summarizeNarration(narration) {
  if (!narration) return ''
  const trimmed = narration.trim()
  const nextLineIndex = trimmed.indexOf('\n')
  if (nextLineIndex === -1) {
    return trimmed
  }
  return trimmed.slice(0, nextLineIndex).trim()
}

function getAiDirective(message) {
  if (!isAiMessage(message)) return null
  return getStructuredDirective(message) || parseAiDirective(message.text)
}

function hasStructuredNarration(message) {
  return Boolean(message.metadata?.structured?.narration)
}

function getMessageDisplayText(message) {
  const structured = message.metadata?.structured
  if (structured?.narration) {
    // If we have a directive with a body that will be displayed separately,
    // return empty string to avoid duplicate text
    const directive = getAiDirective(message)
    if (directive && directive.body) {
      // The directive body will be shown in the directive card
      // Don't show the same text in the main message area
      return ''
    }
    
    // Remove option lines from structured narration if we're showing options as buttons
    if (hasAiOptions(message)) {
      return removeOptionsFromText(structured.narration)
    }
    return structured.narration
  }

  const directive = getAiDirective(message)
  if (directive && directive.body) {
    // Remove option lines from directive body if we're showing options as buttons
    if (hasAiOptions(message)) {
      return removeOptionsFromText(directive.body)
    }
    return directive.body
  }

  const text = stripJsonPayload(message.text) || message.text
  
  // Check cache first
  if (cleanedTextCache.value[message.id]) {
    return cleanedTextCache.value[message.id]
  }
  
  // Remove option lines from text if we're showing options as buttons
  if (hasAiOptions(message)) {
    const cleanedText = removeOptionsFromText(text)
    // Store in cache for future use
    cleanedTextCache.value[message.id] = cleanedText
    return cleanedText
  }
  
  return text
}

function getStructuredOptions(message) {
  const structured = message.metadata?.structured
  if (structured?.options && structured.options.length >= 2) {
    return structured.options.map((text, index) => ({
      id: `${message.id}-structured-${index}`,
      text,
    }))
  }
  return []
}

function getAiOptions(message) {
  if (!isAiMessage(message)) return []
  // Use the original message text, not getMessageDisplayText to avoid circular dependency
  const bodyText = message.text || ''
  const structuredChoices = getStructuredOptions(message)
  if (structuredChoices.length) {
    return structuredChoices
  }
  return parseAiOptionsFromText(bodyText, message.id)
}

function hasAiOptions(message) {
  // Don't show options while the AI message is still streaming
  if (isStreamingAiMessage(message)) {
    return false
  }
  return getAiOptions(message).length > 0
}

function canRunSuggestedRoll(message) {
  const directive = getAiDirective(message)
  return Boolean(directive?.type === 'roll' && directive.notation)
}

function scrollChatToBottom() {
  setTimeout(() => {
    const containers = [inlineChatContainer.value, modalChatContainer.value].filter(Boolean)
    containers.forEach((container) => {
      if (container.offsetParent !== null || container === modalChatContainer.value || container === inlineChatContainer.value) {
        container.scrollTop = container.scrollHeight
      }
    })
  }, 100)
}

function parseSseChunk(rawEvent) {
  const lines = rawEvent.split(/\r?\n/)
  let event = 'message'
  const dataLines = []

  for (const line of lines) {
    if (!line || line.startsWith(':')) continue

    if (line.startsWith('event:')) {
      event = line.slice(6).trim()
      continue
    }

    if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).trimStart())
    }
  }

  const data = dataLines.join('\n')
  let parsedData = data

  if (data) {
    try {
      parsedData = JSON.parse(data)
    } catch {
      parsedData = data
    }
  }

  return {
    event,
    data: parsedData || null,
  }
}

function splitSseBuffer(buffer) {
  const events = []
  let remaining = buffer

  while (true) {
    const match = remaining.match(/\r?\n\r?\n/)

    if (!match || match.index == null) {
      break
    }

    events.push(remaining.slice(0, match.index))
    remaining = remaining.slice(match.index + match[0].length)
  }

  return {
    events,
    remaining,
  }
}

async function postMessage(payload) {
  if (!sessionId.value) {
    throw new Error('Session ID required for multiplayer chat')
  }

  const response = await $fetch(`/api/sessions/${sessionId.value}/messages`, {
    method: 'POST',
    body: payload,
  })

  const message = response.data
  if (!chatMessages.value.some(existingMessage => existingMessage.id === message.id)) {
    chatMessages.value.push(message)
  }
  scrollChatToBottom()

  return message
}

async function executeSuggestedRoll(message) {
  const directive = getAiDirective(message)
  if (!directive?.notation || rollingMessageId.value || !canParticipateInSession.value) {
    return
  }

  try {
    rollingMessageId.value = message.id
    const rollResponse = await $fetch('/api/gameplay/roll', {
      method: 'POST',
      body: {
        notation: directive.notation,
        sessionId: sessionId.value || undefined,
        characterId: selectedCharacterId.value || undefined,
        reason: directive.summary,
      },
    })

    const roll = rollResponse.data
    const rollDetails = [
      `${getPlayerSenderName()} rolls ${roll.notation}`,
      `for ${directive.summary}.`,
      `Result: ${roll.total}`,
      `([${roll.results.join(', ')}${roll.modifier ? `${roll.modifier > 0 ? ' +' : ' '}${roll.modifier}` : ''}]).`,
    ].join(' ')

    await postMessage({
      content: rollDetails,
      messageType: 'dice_roll',
      senderType: 'player',
      characterId: selectedCharacterId.value || undefined,
      metadata: {
        notation: roll.notation,
        total: roll.total,
        results: roll.results,
        modifier: roll.modifier,
        reason: directive.summary,
        sourceMessageId: message.id,
      },
    })
  } catch (error) {
    console.error('Failed to execute suggested roll:', error)
    alert(error.data?.message || error.message || 'Failed to roll dice')
  } finally {
    rollingMessageId.value = ''
  }
}

async function chooseAiOption(message, option) {
  if (!option?.text || selectingOptionMessageId.value || !canParticipateInSession.value) {
    return
  }

  try {
    selectingOptionMessageId.value = message.id
    await postMessage({
      content: option.text,
      messageType: 'chat',
      senderType: 'player',
      characterId: selectedCharacterId.value || undefined,
      metadata: {
        sourceMessageId: message.id,
      },
    })
  } catch (error) {
    console.error('Failed to post AI option:', error)
    alert(error.data?.message || error.message || 'Failed to send the chosen option')
  } finally {
    selectingOptionMessageId.value = ''
  }
}

async function streamAiResponse(playerPrompt) {
  aiStreaming.value = true
  startMessageRefresh()
  
  // Create a client-side streaming message for immediate feedback
  const streamingMessageId = `streaming-${Date.now()}`
  const streamingMessage = {
    id: streamingMessageId,
    sessionId: sessionId.value,
    senderType: 'gm',
    senderId: null,
    characterId: null,
    sender: 'AI Game Master',
    text: '...',
    messageType: 'gm_narrative',
    metadata: {
      streaming: true,
      prompt: playerPrompt,
    },
    createdAt: new Date().toISOString(),
    time: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
    canDelete: false,
  }
  
  // Add the streaming message to chat
  if (!chatMessages.value.some(msg => msg.id === streamingMessageId)) {
    chatMessages.value.push(streamingMessage)
    scrollChatToBottom()
  }

  const response = await fetch('/api/ai/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt: playerPrompt,
      sessionId: sessionId.value || undefined,
      stream: true,
    }),
  })

  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    // Remove the streaming message on error
    chatMessages.value = chatMessages.value.filter(msg => msg.id !== streamingMessageId)
    throw new Error(payload?.message || payload?.statusText || 'AI Game Master is currently unavailable.')
  }

  if (!response.body) {
    // Remove the streaming message on error
    chatMessages.value = chatMessages.value.filter(msg => msg.id !== streamingMessageId)
    throw new Error('Streaming response is not available in this browser.')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  try {
    while (true) {
      const { value, done } = await reader.read()

      if (done) {
        break
      }

      buffer += decoder.decode(value, { stream: true })
      const parsedBuffer = splitSseBuffer(buffer)
      const rawEvents = parsedBuffer.events
      buffer = parsedBuffer.remaining

      for (const rawEvent of rawEvents) {
        const parsed = parseSseChunk(rawEvent)

        if (!parsed.data) continue

        if (parsed.event === 'token') {
          // Update the streaming message with the token data
          const streamingMsgIndex = chatMessages.value.findIndex(msg => msg.id === streamingMessageId)
          if (streamingMsgIndex !== -1) {
            // Append the token data to the streaming message
            const currentText = chatMessages.value[streamingMsgIndex].text || ''
            // chatMessages.value[streamingMsgIndex].text = currentText + parsed.data + ' '
            chatMessages.value[streamingMsgIndex].text = `${currentText} ${parsed.data}`
            scrollChatToBottom()
          }
          // Also load messages from server to get the server-side streaming message
          await loadMessages(false, { autoScroll: true })
          continue
        }

        if (parsed.event === 'done') {
          // Remove the client-side streaming message - server will have the final message
          chatMessages.value = chatMessages.value.filter(msg => msg.id !== streamingMessageId)
          await loadMessages(false, { autoScroll: true })
          continue
        }

        if (parsed.event === 'error') {
          // Remove the streaming message on error
          chatMessages.value = chatMessages.value.filter(msg => msg.id !== streamingMessageId)
          throw new Error(
            typeof parsed.data === 'string'
              ? parsed.data
              : (parsed.data.message || 'AI Game Master is currently unavailable.')
          )
        }
      }
    }

    buffer += decoder.decode()
    // Final load to get the completed message
    await loadMessages(false, { autoScroll: true })
  } catch (error) {
    // Remove the streaming message on error
    chatMessages.value = chatMessages.value.filter(msg => msg.id !== streamingMessageId)
    throw error
  } finally {
    try {
      await reader.cancel()
    } catch {
      // Reader may already be closed.
    }
    aiStreaming.value = false
    startMessageRefresh()
  }
}

async function requestAiResponse(playerPrompt, { postPlayerPrompt = false } = {}) {
  if (!canParticipateInSession.value) {
    alert('Join the session before asking the AI Game Master.')
    return
  }

  if (!canTriggerAi.value) {
    alert('Only the session game master can trigger the AI Game Master.')
    return
  }

  if (!hasPendingPlayerMessages.value) {
    alert('Wait for at least one player message before triggering the AI Game Master.')
    return
  }

  if (!aiConfigured.value) {
    alert('AI Game Master is not configured. Set OPENROUTER_API_KEY in .env and restart the app.')
    return
  }

  const normalizedPrompt = playerPrompt.trim() || 'What happens next in our adventure?'

  if (postPlayerPrompt && playerPrompt.trim()) {
    await postMessage({
      content: normalizedPrompt,
      messageType: 'chat',
      senderType: 'player',
      characterId: selectedCharacterId.value || undefined,
    })
    chatInput.value = ''
  }

  await streamAiResponse(normalizedPrompt)
}

async function sendChatMessage() {
  if (!canParticipateInSession.value) {
    alert('Join the session before sending messages.')
    return
  }

  if (!chatInput.value.trim() || isChatBusy.value) return

  try {
    sendingMessage.value = true
    const playerPrompt = chatInput.value.trim()
    await postMessage({
      content: playerPrompt,
      messageType: 'chat',
      senderType: 'player',
      characterId: selectedCharacterId.value || undefined,
    })
    chatInput.value = ''
    scrollChatToBottom()
  } catch (error) {
    console.error('Failed to send chat message:', error)
    alert(error.data?.message || error.message || 'Failed to send message')
  } finally {
    sendingMessage.value = false
  }
}

async function performAction(action) {
  if (!canParticipateInSession.value) {
    alert('Join the session before performing actions.')
    return
  }

  const actions = {
    move: 'You move carefully forward.',
    attack: 'You prepare an attack stance.',
    cast: 'You begin casting a spell.',
    interact: 'You examine your surroundings.',
  }
  
  const message = actions[action] || 'You perform an action.'

  try {
    await postMessage({
      content: message,
      messageType: 'action',
      senderType: 'player',
      characterId: selectedCharacterId.value || undefined,
      metadata: {
        action,
        actor: getPlayerSenderName(),
      },
    })
  } catch (error) {
    console.error('Failed to send action:', error)
    alert(error.data?.message || error.message || 'Failed to perform action')
  }
}

async function askAI() {
  try {
    sendingMessage.value = true
    await requestAiResponse(chatInput.value, {
      postPlayerPrompt: Boolean(chatInput.value.trim()),
    })
  } catch (error) {
    console.error('AI request failed:', error)
    alert(error.data?.message || 'AI Game Master is currently unavailable.')
  } finally {
    sendingMessage.value = false
  }
}

function toggleChat() {
  showChat.value = !showChat.value
}

function toggleCharacters() {
  showCharacters.value = !showCharacters.value
}
</script>

<style scoped>
.chat-messages::-webkit-scrollbar {
  width: 6px;
}

.chat-messages::-webkit-scrollbar-track {
  background: #374151;
}

.chat-messages::-webkit-scrollbar-thumb {
  background: #4b5563;
  border-radius: 3px;
}
</style>
