// Migration: Create dice_rolls table
// Purpose: Track dice roll history and results

export async function up(knex) {
  return knex.schema.createTable("dice_rolls", (table) => {
    table.string("id", 36).primary();
    table.string("session_id", 36).notNullable();
    table.string("user_id", 36).notNullable();
    table.string("character_id", 36).nullable();
    table.string("dice_notation", 50).notNullable(); // e.g., "2d20+5"
    table.json("results").notNullable(); // Array of individual die results
    table.integer("total").notNullable();
    table.text("reason");
    table.timestamp("created_at").defaultTo(knex.fn.now());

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
      .onDelete("SET NULL");

    // Indexes
    table.index(["session_id", "user_id"]);
    table.index(["created_at"]);
    table.index(["user_id"]);
    table.index(["session_id"]);
  });
}

export async function down(knex) {
  return knex.schema.dropTable("dice_rolls");
}
