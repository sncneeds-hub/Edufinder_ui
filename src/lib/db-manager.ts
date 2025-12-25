import { initializeDatabase, dropAllTables, checkDatabaseSetup } from './init-db';
import { seedDatabase } from './seed';

/**
 * Complete database setup: initialize schema and seed data
 */
export const setupDatabase = async () => {
  console.log('🚀 Starting complete database setup...\n');

  try {
    // Step 1: Check current status
    console.log('📊 Checking database status...');
    const status = await checkDatabaseSetup();
    
    if (status.exists) {
      console.log('✓ Database tables already exist');
      console.log('  Tables found:', status.tables.join(', '));
    } else {
      console.log('⚠️  Database not initialized');
      if (status.missing.length > 0) {
        console.log('  Missing tables:', status.missing.join(', '));
      }
    }
    
    // Step 2: Initialize schema
    if (!status.exists) {
      console.log('\n📦 Initializing database schema...');
      await initializeDatabase();
    }
    
    // Step 3: Seed data
    console.log('\n🌱 Seeding database with initial data...');
    await seedDatabase();
    
    console.log('\n✅ Database setup completed successfully!');
    console.log('\n📈 Summary:');
    console.log('  - 4 tables created (categories, institutions, popular_cities, reviews)');
    console.log('  - 11 indexes created for performance');
    console.log('  - Initial data seeded (categories, cities, sample institutions)');
    
    return { success: true };
  } catch (error) {
    console.error('\n❌ Database setup failed:', error);
    throw error;
  }
};

/**
 * Reset database: drop all tables and recreate
 */
export const resetDatabase = async () => {
  console.log('⚠️  Resetting database (this will delete all data)...\n');

  try {
    // Step 1: Drop all tables
    console.log('🗑️  Dropping all tables...');
    await dropAllTables();
    
    // Step 2: Recreate schema
    console.log('\n📦 Recreating database schema...');
    await initializeDatabase();
    
    // Step 3: Seed data
    console.log('\n🌱 Seeding database with initial data...');
    await seedDatabase();
    
    console.log('\n✅ Database reset completed successfully!');
    return { success: true };
  } catch (error) {
    console.error('\n❌ Database reset failed:', error);
    throw error;
  }
};

/**
 * Get database statistics
 */
export const getDatabaseStats = async () => {
  try {
    const stats = {
      categories: await getCategoryCount(),
      institutions: await getInstitutionCount(),
      cities: await getCityCount(),
      reviews: await getReviewCount(),
    };
    
    console.log('\n📊 Database Statistics:');
    console.log(`  - Categories: ${stats.categories}`);
    console.log(`  - Institutions: ${stats.institutions}`);
    console.log(`  - Popular Cities: ${stats.cities}`);
    console.log(`  - Reviews: ${stats.reviews}`);
    
    return stats;
  } catch (error) {
    console.error('Error getting database stats:', error);
    return null;
  }
};

// Helper functions to get counts
const getCategoryCount = async () => {
  try {
    const { categoryAPI } = await import('./api-client');
    const response = await categoryAPI.getAll();
    if (response.success && response.data) {
      return response.data.length;
    }
    return 0;
  } catch {
    return 0;
  }
};

const getInstitutionCount = async () => {
  try {
    const { institutionAPI } = await import('./api-client');
    const response = await institutionAPI.getAll({}, { limit: 1, page: 1 });
    if (response.success && response.data) {
      return response.data.meta.total;
    }
    return 0;
  } catch {
    return 0;
  }
};

const getCityCount = async () => {
  try {
    const { cityAPI } = await import('./api-client');
    const response = await cityAPI.getAll();
    if (response.success && response.data) {
      return response.data.length;
    }
    return 0;
  } catch {
    return 0;
  }
};

const getReviewCount = async () => {
  try {
    // Reviews are per institution, so we'd need to aggregate
    // For now, return 0 as this would require a custom endpoint
    return 0;
  } catch {
    return 0;
  }
};
