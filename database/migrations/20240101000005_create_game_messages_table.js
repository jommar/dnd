// Migration: Create game_messages table
// Purpose: Store chat messages and game actions

export async function up(knex) {
  await knex.schema.createTable("game_messages", (table) => {
    table.string("id", 36).primary();
    table.string("session_id", 36).notNullable();
    table.enum("sender_type", ["player", "gm", "system"]).notNullable();
    table.string("sender_id", 36).nullable(); // user_id for players, NULL for gm/system
    table.string("character_id", 36).nullable(); // NULL for gm/system messages
    table.text("content").notNullable();
    table
      .enum("message_type", [
        "chat",
        "action",
        "dice_roll",
        "system",
        "gm_narrative",
      ])
      .defaultTo("chat");
    table.json("metadata"); // dice results, action details, etc.
    table.timestamp("created_at", { precision: 6 }).defaultTo(knex.fn.now(6));

    // Foreign keys
    table
      .foreign("session_id")
      .references("id")
      .inTable("game_sessions")
      .onDelete("CASCADE");
    table
      .foreign("sender_id")
      .references("id")
      .inTable("users")
      .onDelete("SET NULL");
    table
      .foreign("character_id")
      .references("id")
      .inTable("characters")
      .onDelete("SET NULL");

    // Indexes
    table.index(["session_id", "created_at"]);
    table.index(["sender_id"]);
    table.index(["session_id", "message_type"]);
    table.index(["created_at"]);
  });
}

export async function down(knex) {
  return knex.schema.dropTable("game_messages");
}
