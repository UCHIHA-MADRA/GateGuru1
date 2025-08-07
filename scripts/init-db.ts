import { db } from '../server/db';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { seedDatabase } from '../server/seedData';

console.log('Initializing database...');

try {
  // Run migrations
  console.log('Running migrations...');
  migrate(db, { migrationsFolder: './migrations' });
  console.log('Migrations completed successfully.');

  // Seed the database
  console.log('Seeding database...');
  seedDatabase();
  console.log('Database seeded successfully.');

  console.log('Database initialization completed.');
} catch (error) {
  console.error('Error initializing database:', error);
  process.exit(1);
}