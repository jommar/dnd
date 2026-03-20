// Migration: Create game_sessions table
// Purpose: Store game session information

export async function up(knex) {
  return knex.schema.createTable('game_sessions', (table) => {
    table.string('id', 36).primary().defaultTo(knex.raw('UUID()'));
    table.string('name', 100).notNullable();
    table.text('description');
    table.string('game_master_id', 36).notNullable();
    table.enum('status', ['pending', 'active', 'paused', 'completed', 'cancelled']).defaultTo('pending');
    table.integer('max_players').defaultTo(5);
    table.integer('current_turn_index').defaultTo(0);
    table.json('settings').defaultTo(knex.raw('JSON_OBJECT()'));
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('started_at').nullable();
    table.timestamp('ended_at').nullable();
    
    // Foreign keys
    table.foreign('game_master_id').references('id').inTable('users').onDelete('CASCADE');
    
    // Indexes
    table.index(['status']);
    table.index(['game_master_id']);
    table.index(['created_at']);
  });
}

export async function down(knex) {
  return knex.schema.dropTable('game_sessions');
}