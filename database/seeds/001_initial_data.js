// Seed: Initial data for D&D game
// Purpose: Populate lookup tables and create initial admin user if needed

export async function seed(knex) {
  // Deletes ALL existing entries
  await knex('characters').del();
  await knex('session_players').del();
  await knex('game_messages').del();
  await knex('dice_rolls').del();
  await knex('ai_context').del();
  await knex('game_sessions').del();
  await knex('users').del();

  // Note: In production, you'd seed with reference data like:
  // - Race options (Human, Elf, Dwarf, Halfling, etc.)
  // - Class options (Fighter, Wizard, Rogue, Cleric, etc.)
  // - Skill lists
  // - Spell lists
  // - Equipment catalogs
  
  // For MVP, we'll keep seeding minimal and let users create their own data
  // The main focus is on the game mechanics, not prepopulated D&D content
  
  console.log('Database seeded successfully!');
}

// For more comprehensive seeding in the future:
// export async function seed(knex) {
//   // Seed races
//   await knex('races').insert([
//     { id: 1, name: 'Human', description: 'Versatile and adaptable' },
//     { id: 2, name: 'Elf', description: 'Graceful and long-lived' },
//     { id: 3, name: 'Dwarf', description: 'Sturdy and resilient' },
//     { id: 4, name: 'Halfling', description: 'Small and nimble' },
//   ]);
//   
//   // Seed classes
//   await knex('classes').insert([
//     { id: 1, name: 'Fighter', hit_die: 10, primary_ability: 'strength' },
//     { id: 2, name: 'Wizard', hit_die: 6, primary_ability: 'intelligence' },
//     { id: 3, name: 'Rogue', hit_die: 8, primary_ability: 'dexterity' },
//     { id: 4, name: 'Cleric', hit_die: 8, primary_ability: 'wisdom' },
//   ]);
// }