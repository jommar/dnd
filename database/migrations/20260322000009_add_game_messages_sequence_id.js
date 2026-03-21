// Migration: Add sequence ordering to game_messages
// Purpose: Preserve exact insertion order for chat, action, and dice messages

export async function up(knex) {
  await knex.raw(`
    ALTER TABLE game_messages
    ADD COLUMN sequence_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT UNIQUE
  `);
}

export async function down(knex) {
  await knex.raw(`
    ALTER TABLE game_messages
    DROP COLUMN sequence_id
  `);
}
