// Migration: Increase game_messages timestamp precision
// Purpose: Preserve message order for messages created within the same second

export async function up(knex) {
  await knex.schema.alterTable("game_messages", (table) => {
    table
      .timestamp("created_at", { precision: 6 })
      .defaultTo(knex.fn.now(6))
      .alter();
  });
}

export async function down(knex) {
  await knex.schema.alterTable("game_messages", (table) => {
    table.timestamp("created_at").defaultTo(knex.fn.now()).alter();
  });
}
