#!/usr/bin/env tsx

/**
 * Database migration script
 * Run with: npm run db:migrate
 */

import { initializeDatabase } from './database';

async function main() {
  console.log('🚀 Starting database migration...\n');

  try {
    initializeDatabase();
    console.log('\n✅ Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  }
}

main();
