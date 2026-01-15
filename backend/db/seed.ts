#!/usr/bin/env tsx

/**
 * Database seed script for development
 * Run with: npm run db:seed
 */

import { getDatabase, initializeDatabase } from './database';
import { randomUUID } from 'crypto';

async function main() {
  console.log('🌱 Seeding database with development data...\n');

  try {
    // Initialize database
    initializeDatabase();
    const db = getDatabase();

    // Seed a sample project
    const projectId = randomUUID();
    db.prepare(`
      INSERT INTO projects (id, name, path)
      VALUES (?, ?, ?)
    `).run(projectId, 'Kiro Studio', process.cwd());

    console.log('✅ Created sample project');

    // Seed a sample specification
    const specId = randomUUID();
    db.prepare(`
      INSERT INTO specifications (id, project_id, feature_name, content, version)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      specId,
      projectId,
      'kiro-studio',
      '# Sample Specification\n\nThis is a sample spec for development.',
      1
    );

    console.log('✅ Created sample specification');

    // Seed user preferences
    db.prepare(`
      INSERT OR REPLACE INTO user_preferences (key, value)
      VALUES (?, ?)
    `).run('theme', 'dark');

    db.prepare(`
      INSERT OR REPLACE INTO user_preferences (key, value)
      VALUES (?, ?)
    `).run('default_framework', 'fast-check');

    console.log('✅ Created user preferences');

    console.log('\n✅ Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seeding failed:', error);
    process.exit(1);
  }
}

main();
