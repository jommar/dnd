// Migration: Create ai_context table
// Purpose: Store AI conversation context and game state

export async function up(knex) {
  return knex.schema.createTable('ai_context', (table) => {
    table.string('id', 36).primary().defaultTo(knex.raw('UUID()'));
    table.string('session_id', 36).notNullable();
    table.enum('context_type', ['conversation', 'story', 'npc', 'rules']).notNullable();
    table.json('content').notNullable(); // Conversation history, story elements, etc.
    table.integer('token_count').defaultTo(0);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now()).updateTo(knex.fn.now());
    
    // Foreign keys
    table.foreign('session_id').references('id').inTable('game_sessions').onDelete('CASCADE');
    
    // Indexes
    table.index(['session_id', 'context_type']);
    table.index(['session_id']);
    table.index(['context_type']);
  });
}

export async function down(knex) {
  return knex.schema.dropTable('ai_context');
}