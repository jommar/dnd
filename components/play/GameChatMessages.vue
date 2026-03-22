<template>
  <div
    ref="scrollContainer"
    :class="[
      'chat-messages space-y-3 overflow-y-auto rounded-xl bg-gray-900/80 p-4',
      containerClass,
    ]"
  >
    <div
      v-for="message in messages"
      :key="messageKeyPrefix ? `${messageKeyPrefix}-${message.id}` : message.id"
      :class="['flex', getMessageAlignment(message)]"
    >
      <div
        :class="[
          'max-w-[85%] rounded-2xl px-4 py-3 shadow-sm',
          getMessageBubbleClass(message),
        ]"
      >
        <div class="mb-1 flex items-center justify-between gap-3">
          <div class="flex items-center gap-2">
            <span
              class="text-sm font-bold"
              :class="getMessageSenderClass(message)"
            >
              {{ message.sender }}
            </span>
            <span class="text-xs text-gray-400">{{ message.time }}</span>
          </div>
          <button
            v-if="message.canDelete"
            :disabled="deletingMessageId === message.id"
            class="rounded bg-gray-900/40 px-2 py-1 text-sm text-gray-300 transition hover:bg-red-900/40 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-60"
            :title="
              deletingMessageId === message.id
                ? 'Deleting message'
                : 'Delete message'
            "
            aria-label="Delete message"
            @click="props.onDeleteMessage?.(message)"
          >
            {{ deletingMessageId === message.id ? "..." : "🗑" }}
          </button>
        </div>
        <div
          v-if="getAiDirective(message)"
          class="mb-3 rounded-xl border px-3 py-2"
          :class="
            getAiDirective(message)?.type === 'roll'
              ? 'border-amber-400/40 bg-amber-500/10'
              : 'border-emerald-400/30 bg-emerald-500/10'
          "
        >
          <div class="flex items-start justify-between gap-3">
            <div>
              <div
                class="text-xs font-semibold uppercase tracking-wide"
                :class="
                  getAiDirective(message)?.type === 'roll'
                    ? 'text-amber-200'
                    : 'text-emerald-200'
                "
              >
                {{
                  getAiDirective(message)?.type === "roll"
                    ? "Roll Required"
                    : "No Roll"
                }}
              </div>
              <p
                class="mt-1 text-sm font-medium"
                :class="
                  getAiDirective(message)?.type === 'roll'
                    ? 'text-amber-50'
                    : 'text-emerald-50'
                "
              >
                {{ getAiDirective(message)?.summary }}
              </p>
            </div>
            <button
              v-if="canRunSuggestedRoll(message)"
              :disabled="
                rollingMessageId === message.id || !canParticipateInSession
              "
              class="shrink-0 rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-gray-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
              @click="props.onExecuteSuggestedRoll?.(message)"
            >
              {{
                rollingMessageId === message.id
                  ? "Rolling..."
                  : `Roll ${getAiDirective(message)?.notation}`
              }}
            </button>
          </div>
        </div>
        <div
          v-if="hasAiOptions(message)"
          class="mb-3 rounded-xl border border-gray-700 bg-gray-900/30 p-3"
        >
          <div
            class="text-xs font-semibold uppercase tracking-wide text-gray-400"
          >
            Choose an option
          </div>
          <div class="mt-2 space-y-2">
            <button
              v-for="option in getAiOptions(message)"
              :key="option.id"
              :disabled="
                selectingOptionMessageId === message.id ||
                !canParticipateInSession
              "
              class="w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-sm font-semibold text-white transition hover:border-gray-400 hover:bg-gray-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              @click="props.onChooseAiOption?.(message, option)"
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
</template>

<script setup>
import { nextTick, ref, watch } from "vue";

const props = defineProps({
  messages: {
    type: Array,
    default: () => [],
  },
  canParticipateInSession: {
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
  containerClass: {
    type: String,
    default: "",
  },
  messageKeyPrefix: {
    type: String,
    default: "",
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

const QUICK_ROLL_OPTIONS = ["1d20", "2d6", "3d6", "4d6", "1d100", "1d12"];
const PLAYER_MESSAGE_STYLES = [
  {
    bubble: "bg-sky-600/90 border border-sky-400/40",
    sender: "text-sky-100",
    text: "text-sky-50",
  },
  {
    bubble: "bg-rose-600/90 border border-rose-400/40",
    sender: "text-rose-100",
    text: "text-rose-50",
  },
  {
    bubble: "bg-amber-600/90 border border-amber-400/40",
    sender: "text-amber-100",
    text: "text-amber-50",
  },
  {
    bubble: "bg-violet-600/90 border border-violet-400/40",
    sender: "text-violet-100",
    text: "text-violet-50",
  },
  {
    bubble: "bg-cyan-600/90 border border-cyan-400/40",
    sender: "text-cyan-100",
    text: "text-cyan-50",
  },
  {
    bubble: "bg-fuchsia-600/90 border border-fuchsia-400/40",
    sender: "text-fuchsia-100",
    text: "text-fuchsia-50",
  },
];
const OPTION_LINE_REGEX =
  /^(?:Option\s*\d+[:.)]|[0-9]+[.)]|[A-Z][).])\s*(.+)$/i;
const JSON_BLOCK_REGEX = /\r?\n---JSON---\r?\n/;

const scrollContainer = ref(null);
const cleanedTextCache = ref({});

function getPlayerMessageStyle(message) {
  const senderName = message.sender || "Player";
  let hash = 0;

  for (let index = 0; index < senderName.length; index += 1) {
    hash = (hash << 5) - hash + senderName.charCodeAt(index);
    hash |= 0;
  }

  return PLAYER_MESSAGE_STYLES[Math.abs(hash) % PLAYER_MESSAGE_STYLES.length];
}

function isAiMessage(message) {
  return (
    message.senderType === "gm" ||
    message.messageType === "gm_narrative" ||
    message.sender === "AI Game Master"
  );
}

function isHumanMessage(message) {
  return message.senderType === "player";
}

function isStreamingAiMessage(message) {
  return Boolean(message.metadata?.streaming);
}

function getMessageAlignment(message) {
  return isHumanMessage(message) ? "justify-end" : "justify-start";
}

function getMessageBubbleClass(message) {
  if (isHumanMessage(message)) {
    return getPlayerMessageStyle(message).bubble;
  }

  if (isAiMessage(message)) {
    if (isStreamingAiMessage(message)) {
      return "bg-amber-900/80 border border-amber-500/40 shadow-xl";
    }
    return "bg-emerald-900/70 border border-emerald-500/30";
  }

  return "bg-gray-700 border border-gray-600";
}

function getMessageSenderClass(message) {
  if (isHumanMessage(message)) return getPlayerMessageStyle(message).sender;
  if (isAiMessage(message))
    return isStreamingAiMessage(message)
      ? "text-amber-200"
      : "text-emerald-200";
  return "text-white";
}

function getMessageTextClass(message) {
  if (isHumanMessage(message)) return getPlayerMessageStyle(message).text;
  if (isAiMessage(message))
    return isStreamingAiMessage(message) ? "text-amber-50" : "text-emerald-50";
  return "text-gray-200";
}

function parseAiDirective(text) {
  if (typeof text !== "string") return null;

  const normalized = text.trim();
  if (!normalized) return null;

  const rollMatch = normalized.match(/^ROLL REQUIRED:\s*(.+)$/is);
  if (rollMatch) {
    const remainder = rollMatch[1].trim();
    const [summaryLine, ...bodyLines] = remainder.split("\n");
    const summary = summaryLine.trim();
    const notation = QUICK_ROLL_OPTIONS.find((option) =>
      new RegExp(`\\b${option}\\b`, "i").test(summary),
    );
    return {
      type: "roll",
      summary,
      notation: notation || "",
      body: bodyLines.join("\n").trim(),
    };
  }

  const noRollMatch = normalized.match(/^NO ROLL:\s*(.+)$/is);
  if (noRollMatch) {
    const remainder = noRollMatch[1].trim();
    const [summaryLine, ...bodyLines] = remainder.split("\n");
    return {
      type: "no-roll",
      summary: summaryLine.trim(),
      notation: "",
      body: bodyLines.join("\n").trim(),
    };
  }

  return null;
}

function parseAiOptionsFromText(text, messageId) {
  if (!text) return [];

  const matches = [];
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  for (const line of lines) {
    const match = line.match(OPTION_LINE_REGEX);
    if (match && match[1]) {
      const trimmed = match[1].trim();
      if (trimmed) matches.push(trimmed);
    }
  }

  if (matches.length < 2) {
    return [];
  }

  return matches.map((optionText, index) => ({
    id: `${messageId}-choice-${index}`,
    text: optionText,
  }));
}

function removeOptionsFromText(text) {
  if (!text) return text;

  const lines = text.split(/\r?\n/);
  const filteredLines = [];

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) {
      filteredLines.push(line);
      continue;
    }

    if (!trimmedLine.match(OPTION_LINE_REGEX)) {
      filteredLines.push(line);
    }
  }

  return filteredLines.join("\n").trim();
}

function stripJsonPayload(text) {
  if (!text) return "";
  const match = text.match(JSON_BLOCK_REGEX);
  if (match && match.index != null) {
    return text.slice(0, match.index).trim();
  }
  return text.trim();
}

function summarizeNarration(narration) {
  if (!narration) return "";
  const trimmed = narration.trim();
  const nextLineIndex = trimmed.indexOf("\n");
  if (nextLineIndex === -1) {
    return trimmed;
  }
  return trimmed.slice(0, nextLineIndex).trim();
}

function getStructuredDirective(message) {
  const structured = message.metadata?.structured;
  if (!structured) return null;

  if (structured.needsRoll) {
    return {
      type: "roll",
      summary: structured.rollInstruction || "",
      notation:
        QUICK_ROLL_OPTIONS.find((option) =>
          structured.rollInstruction?.includes(option),
        ) || "",
      body: structured.narration || "",
    };
  }

  if (structured.narration) {
    return {
      type: "no-roll",
      summary: summarizeNarration(structured.narration) || "No roll required",
      notation: "",
      body: structured.narration,
    };
  }

  return null;
}

function getAiDirective(message) {
  if (!isAiMessage(message)) return null;
  return getStructuredDirective(message) || parseAiDirective(message.text);
}

function getStructuredOptions(message) {
  const structured = message.metadata?.structured;
  if (structured?.options && structured.options.length >= 2) {
    return structured.options.map((text, index) => ({
      id: `${message.id}-structured-${index}`,
      text,
    }));
  }
  return [];
}

function getAiOptions(message) {
  if (!isAiMessage(message)) return [];
  const structuredChoices = getStructuredOptions(message);
  if (structuredChoices.length) {
    return structuredChoices;
  }
  return parseAiOptionsFromText(message.text || "", message.id);
}

function hasAiOptions(message) {
  if (isStreamingAiMessage(message)) {
    return false;
  }
  return getAiOptions(message).length > 0;
}

function getMessageDisplayText(message) {
  const structured = message.metadata?.structured;
  if (structured?.narration) {
    const directive = getAiDirective(message);
    if (directive && directive.body) {
      return "";
    }

    if (hasAiOptions(message)) {
      return removeOptionsFromText(structured.narration);
    }
    return structured.narration;
  }

  const directive = getAiDirective(message);
  if (directive && directive.body) {
    if (hasAiOptions(message)) {
      return removeOptionsFromText(directive.body);
    }
    return directive.body;
  }

  const text = stripJsonPayload(message.text) || message.text;

  if (cleanedTextCache.value[message.id]) {
    return cleanedTextCache.value[message.id];
  }

  if (hasAiOptions(message)) {
    const cleanedText = removeOptionsFromText(text);
    cleanedTextCache.value[message.id] = cleanedText;
    return cleanedText;
  }

  return text;
}

function canRunSuggestedRoll(message) {
  const directive = getAiDirective(message);
  return Boolean(directive?.type === "roll" && directive.notation);
}

function scrollToBottom() {
  nextTick(() => {
    if (scrollContainer.value) {
      scrollContainer.value.scrollTop = scrollContainer.value.scrollHeight;
    }
  });
}

watch(
  () =>
    props.messages
      .map(
        (message) =>
          `${message.id}:${message.text}:${message.metadata?.streaming ? "1" : "0"}`,
      )
      .join("|"),
  () => {
    scrollToBottom();
  },
);

defineExpose({
  scrollToBottom,
});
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
