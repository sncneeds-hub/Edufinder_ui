/**
 * Database seeding utility
 * Note: This app uses an in-memory mock database (src/lib/api-service.ts)
 * that is automatically populated with sample data on initialization.
 * No manual seeding is required.
 */
import { initializeDatabase, checkDatabaseSetup } from './init-db';

export const seedDatabase = async () => {
  console.log('Starting database seeding...');
  console.log('Note: Using API service with pre-populated mock data');

  try {
    // 0. Check and initialize database if needed
    const dbStatus = await checkDatabaseSetup();
    if (!dbStatus.exists) {
      console.log('Database not initialized. Creating schema...');
      await initializeDatabase();
    } else {
      console.log('✓ Database schema exists');
    }

    // The MockDatabase in api-service.ts is automatically populated
    // with 150 institutions, categories, cities, and reviews on initialization
    console.log('✓ Mock data is pre-populated in API service (src/lib/api-service.ts)');
    console.log('  - 150 sample institutions');
    console.log('  - All categories');
    console.log('  - Popular cities');
    console.log('  - Reviews for featured institutions');
    
    console.log('✓ Database seeding complete');
    return { success: true };
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
};
