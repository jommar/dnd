// Migration: Create session_players table
// Purpose: Track which players are in each game session

export async function up(knex) {
  return knex.schema.createTable("session_players", (table) => {
    table.string("session_id", 36).notNullable();
    table.string("user_id", 36).notNullable();
    table.string("character_id", 36).notNullable();
    table.timestamp("joined_at").defaultTo(knex.fn.now());
    table.boolean("is_ready").defaultTo(false);
    table.integer("turn_order");

    // Composite primary key
    table.primary(["session_id", "user_id"]);

    // Foreign keys
    table
      .foreign("session_id")
      .references("id")
      .inTable("game_sessions")
      .onDelete("CASCADE");
    table
      .foreign("user_id")
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
    table
      .foreign("character_id")
      .references("id")
      .inTable("characters")
      .onDelete("CASCADE");

    // Indexes
    table.index(["session_id"]);
    table.index(["user_id"]);
    table.index(["session_id", "user_id"]);
    table.index(["is_ready"]);
  });
}

export async function down(knex) {
  return knex.schema.dropTable("session_players");
}
