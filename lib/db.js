import knex from 'knex';
import { config } from './config.js';

// Initialize knex with the database configuration
const db = knex(config.database);

// Add helper methods to the db instance if needed
db.healthCheck = async () => {
  try {
    const result = await db.raw('SELECT 1 as health_check');
    return { healthy: true, result: result[0] };
  } catch (error) {
    console.error('Database health check failed:', error);
    return { healthy: false, error: error.message };
  }
};

// Close connection helper
db.close = async () => {
  await db.destroy();
};

export default db;
