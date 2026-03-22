import db from "./db.js";

const MESSAGE_BASE_COLUMNS = [
  "game_messages.*",
  "characters.name as character_name",
  "users.display_name as sender_name",
];

function createMessageBaseQuery(sessionId) {
  return db("game_messages")
    .select(...MESSAGE_BASE_COLUMNS)
    .leftJoin("characters", "game_messages.character_id", "characters.id")
    .leftJoin("users", "game_messages.sender_id", "users.id")
    .where("game_messages.session_id", sessionId);
}

async function fetchOrderedMessages(
  sessionId,
  { order = "asc", limit = 100 } = {},
) {
  const buildQuery = () => createMessageBaseQuery(sessionId);

  try {
    return await buildQuery()
      .orderBy("game_messages.sequence_id", order)
      .orderBy("game_messages.id", order)
      .limit(limit);
  } catch (error) {
    if (error?.message?.includes("sequence_id")) {
      console.warn(
        "Sequence column missing; falling back to created_at ordering",
      );
      return await buildQuery()
        .orderBy("game_messages.created_at", order)
        .orderBy("game_messages.id", order)
        .limit(limit);
    }
    throw error;
  }
}

export { fetchOrderedMessages };
