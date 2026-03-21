// Database connection using Knex.js
import knex from 'knex';
import { config } from './config.js';

// Create Knex instance with database configuration
const db = knex(config.database);

// Helper functions for common operations
export default {
  // Raw Knex instance
  knex: db,
  
  // Raw query execution
  raw: (sql, bindings) => db.raw(sql, bindings),
  
  // Helper functions
  fn: {
    now: () => db.raw('NOW()'),
    uuid: () => db.raw('UUID()'),
  },
  
  // Table references
  users: () => db('users'),
  characters: () => db('characters'),
  gameSessions: () => db('game_sessions'),
  sessionPlayers: () => db('session_players'),
  gameMessages: () => db('game_messages'),
  diceRolls: () => db('dice_rolls'),
  aiContext: () => db('ai_context'),
  
  // Transaction support
  transaction: (callback) => db.transaction(callback),
  
  // Health check
  healthCheck: async () => {
    try {
      const result = await db.raw('SELECT 1 as health_check');
      return { healthy: true, result: result[0] };
    } catch (error) {
      console.error('Database health check failed:', error);
      return { healthy: false, error: error.message };
    }
  },
  
  // Close connection (for cleanup)
  close: () => db.destroy(),
};

// Auto-close connection on process exit
process.on('SIGINT', async () => {
  console.log('Closing database connection...');
  await db.destroy();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Closing database connection...');
  await db.destroy();
  process.exit(0);
});

// Test connection on startup (in development)
if (process.env.NODE_ENV === 'development') {
  db.raw('SELECT 1')
    .then(() => console.log('✅ Database connection established'))
    .catch((err) => console.error('❌ Database connection failed:', err.message));
}