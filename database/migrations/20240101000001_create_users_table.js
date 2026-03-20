// Migration: Create users table
// Purpose: Store user information from Google OAuth

export async function up(knex) {
  return knex.schema.createTable('users', (table) => {
    table.string('id', 36).primary().defaultTo(knex.raw('UUID()'));
    table.string('google_id', 255).unique().notNullable();
    table.string('email', 255).unique().notNullable();
    table.string('display_name', 100);
    table.text('avatar_url');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now()).updateTo(knex.fn.now());
    table.timestamp('last_login_at');
    table.boolean('is_active').defaultTo(true);
    
    // Indexes
    table.index(['google_id']);
    table.index(['email']);
    table.index(['is_active']);
  });
}

export async function down(knex) {
  return knex.schema.dropTable('users');
}