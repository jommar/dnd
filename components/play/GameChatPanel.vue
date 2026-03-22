<template>
  <div>
    <div
      v-if="expanded"
      class="fixed inset-x-0 bottom-0 top-20 z-40 flex items-center justify-center bg-gray-950/80 px-3 py-4"
    >
      <div
        class="flex h-full w-full max-w-6xl flex-col rounded-2xl border border-gray-700 bg-gray-900 shadow-2xl"
      >
        <div
          class="flex items-center justify-between border-b border-gray-800 px-5 py-4"
        >
          <div>
            <h2 class="text-2xl font-bold text-white">Game Chat</h2>
            <p class="mt-1 text-sm text-gray-400">
              Expanded conversation view for tabletop and tablet play.
            </p>
          </div>
          <button
            class="rounded bg-gray-800 px-3 py-2 text-sm text-gray-300 transition hover:bg-gray-700"
            title="Minimize chat"
            aria-label="Minimize chat"
            @click="closeExpanded"
          >
            ⤡
          </button>
        </div>
        <div class="flex-1 overflow-hidden p-5">
          <div class="mb-4 flex items-center justify-between">
            <div
              v-if="!canParticipateInSession"
              class="rounded border border-amber-700 bg-amber-900/40 px-4 py-3 text-sm text-amber-200"
            >
              Join the session before sending or viewing session chat.
            </div>
            <div
              v-else-if="!session.isGameMaster"
              class="rounded border border-blue-800 bg-blue-950/40 px-4 py-3 text-sm text-blue-100"
            >
              Player messages stay in chat until the session GM decides to
              trigger the AI response.
            </div>
          </div>
          <div class="flex h-[calc(100%-4.5rem)] flex-col">
            <GameChatMessages
              ref="modalMessagesRef"
              :messages="messages"
              :can-participate-in-session="canParticipateInSession"
              :deleting-message-id="deletingMessageId"
              :rolling-message-id="rollingMessageId"
              :selecting-option-message-id="selectingOptionMessageId"
              container-class="chat-messages-modal mb-4 flex-1 bg-gray-950/70"
              message-key-prefix="modal"
              :on-delete-message="onDeleteMessage"
              :on-execute-suggested-roll="onExecuteSuggestedRoll"
              :on-choose-ai-option="onChooseAiOption"
            />
            <div class="flex flex-wrap gap-2">
              <input
                v-model="chatInput"
                type="text"
                placeholder="Describe what your character says or does..."
                class="min-w-0 flex-1 rounded-xl border border-gray-600 bg-gray-700 p-3"
                :disabled="!canParticipateInSession || isChatBusy"
                @keyup.enter="handleSend"
              />
              <button
                :disabled="!canParticipateInSession || isChatBusy"
                :class="[
                  'rounded-xl px-5 py-3 font-medium transition',
                  canParticipateInSession && !isChatBusy
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-blue-900/40 text-gray-400 cursor-not-allowed',
                ]"
                @click="handleSend"
              >
                {{ isChatBusy ? "Sending..." : "Send" }}
              </button>
              <button
                v-if="canTriggerAi"
                :disabled="
                  !aiConfigured || !hasPendingPlayerMessages || isChatBusy
                "
                :class="[
                  'rounded-xl px-5 py-3 font-medium transition',
                  aiConfigured && hasPendingPlayerMessages && !isChatBusy
                    ? 'bg-emerald-700 hover:bg-emerald-600 text-white'
                    : 'bg-emerald-950/40 text-gray-400 cursor-not-allowed',
                ]"
                :title="
                  hasPendingPlayerMessages
                    ? 'Trigger the AI Game Master'
                    : 'Wait for player messages before triggering the AI'
                "
                @click="handleTriggerAi"
              >
                {{ isChatBusy ? "Thinking..." : "Trigger AI" }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-gray-800 rounded-xl p-6">
      <div class="mb-4 flex items-center justify-between gap-3">
        <h3 class="text-xl font-bold text-white">Game Chat</h3>
        <button
          class="rounded bg-gray-700 px-3 py-2 text-sm text-white transition hover:bg-gray-600"
          title="Maximize chat"
          aria-label="Maximize chat"
          @click="openExpanded"
        >
          ⤢
        </button>
      </div>
      <div
        v-if="!canParticipateInSession"
        class="mb-4 rounded border border-amber-700 bg-amber-900/40 px-4 py-3 text-sm text-amber-200"
      >
        Join the session before sending or viewing session chat.
      </div>
      <div
        v-else-if="!session.isGameMaster"
        class="mb-4 rounded border border-blue-800 bg-blue-950/40 px-4 py-3 text-sm text-blue-100"
      >
        Player messages stay in chat until the session GM decides to trigger the
        AI response.
      </div>
      <GameChatMessages
        ref="inlineMessagesRef"
        :messages="messages"
        :can-participate-in-session="canParticipateInSession"
        :deleting-message-id="deletingMessageId"
        :rolling-message-id="rollingMessageId"
        :selecting-option-message-id="selectingOptionMessageId"
        container-class="mb-4 min-h-[28rem] max-h-[40rem]"
        :on-delete-message="onDeleteMessage"
        :on-execute-suggested-roll="onExecuteSuggestedRoll"
        :on-choose-ai-option="onChooseAiOption"
      />
      <div class="flex flex-wrap gap-2">
        <input
          v-model="chatInput"
          type="text"
          placeholder="Describe what your character says or does..."
          class="min-w-0 flex-1 rounded-xl border border-gray-600 bg-gray-700 p-3"
          :disabled="!canParticipateInSession || isChatBusy"
          @keyup.enter="handleSend"
        />
        <button
          :disabled="!canParticipateInSession || isChatBusy"
          :class="[
            'rounded-xl px-5 py-3 font-medium transition',
            canParticipateInSession && !isChatBusy
              ? 'bg-blue-600 hover:bg-blue-700 text-white'
              : 'bg-blue-900/40 text-gray-400 cursor-not-allowed',
          ]"
          @click="handleSend"
        >
          {{ isChatBusy ? "Sending..." : "Send" }}
        </button>
        <button
          v-if="canTriggerAi"
          :disabled="!aiConfigured || !hasPendingPlayerMessages || isChatBusy"
          :class="[
            'rounded-xl px-5 py-3 font-medium transition',
            aiConfigured && hasPendingPlayerMessages && !isChatBusy
              ? 'bg-emerald-700 hover:bg-emerald-600 text-white'
              : 'bg-emerald-950/40 text-gray-400 cursor-not-allowed',
          ]"
          :title="
            hasPendingPlayerMessages
              ? 'Trigger the AI Game Master'
              : 'Wait for player messages before triggering the AI'
          "
          @click="handleTriggerAi"
        >
          {{ isChatBusy ? "Thinking..." : "Trigger AI" }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { nextTick, ref, watch } from "vue";
import GameChatMessages from "./GameChatMessages.vue";

const props = defineProps({
  session: {
    type: Object,
    required: true,
  },
  messages: {
    type: Array,
    default: () => [],
  },
  canParticipateInSession: {
    type: Boolean,
    default: false,
  },
  canTriggerAi: {
    type: Boolean,
    default: false,
  },
  aiConfigured: {
    type: Boolean,
    default: false,
  },
  hasPendingPlayerMessages: {
    type: Boolean,
    default: false,
  },
  isChatBusy: {
    type: Boolean,
    default: false,
  },
  deletingMessageId: {
    type: String,
    default: "",
  },
  rollingMessageId: {
    type: String,
    default: "",
  },
  selectingOptionMessageId: {
    type: String,
    default: "",
  },
  onSendMessage: {
    type: Function,
    required: true,
  },
  onTriggerAi: {
    type: Function,
    required: true,
  },
  onDeleteMessage: {
    type: Function,
    default: null,
  },
  onExecuteSuggestedRoll: {
    type: Function,
    default: null,
  },
  onChooseAiOption: {
    type: Function,
    default: null,
  },
});

const expanded = ref(false);
const chatInput = ref("");
const inlineMessagesRef = ref(null);
const modalMessagesRef = ref(null);

async function handleSend() {
  const message = chatInput.value.trim();
  if (!message) return;

  const didSend = await props.onSendMessage(message);
  if (didSend !== false) {
    chatInput.value = "";
  }
}

async function handleTriggerAi() {
  const didTrigger = await props.onTriggerAi(chatInput.value);
  if (didTrigger !== false) {
    chatInput.value = "";
  }
}

function openExpanded() {
  expanded.value = true;
}

function closeExpanded() {
  expanded.value = false;
}

function scrollActiveViews() {
  inlineMessagesRef.value?.scrollToBottom();
  if (expanded.value) {
    modalMessagesRef.value?.scrollToBottom();
  }
}

watch(
  () => props.messages.length,
  () => {
    scrollActiveViews();
  },
);

watch(expanded, async (isExpanded) => {
  if (isExpanded) {
    await nextTick();
    modalMessagesRef.value?.scrollToBottom();
    return;
  }

  await nextTick();
  inlineMessagesRef.value?.scrollToBottom();
});
</script>
