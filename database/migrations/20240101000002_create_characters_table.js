// Migration: Create characters table
// Purpose: Store character information and stats

export async function up(knex) {
  return knex.schema.createTable('characters', (table) => {
    table.string('id', 36).primary().defaultTo(knex.raw('UUID()'));
    table.string('user_id', 36).notNullable();
    table.string('name', 100).notNullable();
    table.string('race', 50).notNullable();
    table.string('class', 50).notNullable();
    table.integer('level').defaultTo(1);
    table.integer('experience').defaultTo(0);
    
    // Core attributes (1-20 range in D&D 5e)
    table.integer('strength').notNullable().defaultTo(10);
    table.integer('dexterity').notNullable().defaultTo(10);
    table.integer('constitution').notNullable().defaultTo(10);
    table.integer('intelligence').notNullable().defaultTo(10);
    table.integer('wisdom').notNullable().defaultTo(10);
    table.integer('charisma').notNullable().defaultTo(10);
    
    // Derived stats
    table.integer('hit_points').notNullable().defaultTo(10);
    table.integer('max_hit_points').notNullable().defaultTo(10);
    table.integer('armor_class').notNullable().defaultTo(10);
    table.integer('speed').notNullable().defaultTo(30);
    
    // JSON fields for flexible data
    table.json('inventory').defaultTo(knex.raw('JSON_OBJECT()'));
    table.json('equipment').defaultTo(knex.raw('JSON_OBJECT()'));
    table.json('spells').defaultTo(knex.raw('JSON_ARRAY()'));
    
    // Descriptive fields
    table.text('background');
    table.text('personality');
    table.text('appearance');
    
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now()).updateTo(knex.fn.now());
    
    // Foreign keys
    table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
    
    // Indexes
    table.index(['user_id']);
    table.index(['name']);
    table.index(['race', 'class']);
  });
}

export async function down(knex) {
  return knex.schema.dropTable('characters');
}