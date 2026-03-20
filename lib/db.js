// Database connection using Knex.js
import knex from 'knex';
import { config } from './config.js';

// Create Knex instance with configuration
const db = knex(config.database);

// Test connection
db.raw('SELECT 1')
  .then(() => {
    console.log('✅ Database connected successfully');
  })
  .catch((err) => {
    console.error('❌ Database connection failed:', err);
    process.exit(1);
  });

export default db;