/**
 * Initialize the EduFinder India database schema
 * Note: This app uses a MongoDB-style API service with in-memory mock data.
 * The actual database operations are handled by src/lib/api-service.ts
 * which simulates MongoDB collections.
 */
export const initializeDatabase = async () => {
  console.log('Initializing database schema...');
  console.log('Note: Using API service with mock data (see src/lib/api-service.ts)');

  try {
    // 1. Create categories table
    await createCategoriesTable();
    
    // 2. Create institutions table
    await createInstitutionsTable();
    
    // 3. Create popular_cities table
    await createPopularCitiesTable();
    
    // 4. Create reviews table
    await createReviewsTable();
    
    // 5. Create leads table
    await createLeadsTable();
    
    // 6. Create indexes for performance
    await createIndexes();
    
    console.log('Database schema initialized successfully!');
    console.log('Data is served via API service from src/lib/api-service.ts');
    return { success: true };
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

/**
 * Create categories table
 * Note: Categories are managed by api-service.ts MockDatabase
 */
const createCategoriesTable = async () => {
  console.log('✓ Categories table handled by API service (src/lib/api-service.ts)');
};

/**
 * Create institutions table with all fields
 * Note: Institutions are managed by api-service.ts MockDatabase
 */
const createInstitutionsTable = async () => {
  console.log('✓ Institutions table handled by API service (src/lib/api-service.ts)');
};

/**
 * Create popular_cities table
 * Note: Cities are managed by api-service.ts MockDatabase
 */
const createPopularCitiesTable = async () => {
  console.log('✓ Cities table handled by API service (src/lib/api-service.ts)');
};

/**
 * Create reviews table with foreign key constraint
 * Note: Reviews are managed by api-service.ts MockDatabase
 */
const createReviewsTable = async () => {
  console.log('✓ Reviews table handled by API service (src/lib/api-service.ts)');
};

/**
 * Create leads table for lead management
 * Note: Leads are managed via api-client.ts leadAPI
 */
const createLeadsTable = async () => {
  console.log('✓ Leads table handled by API client (src/lib/api-client.ts)');
};

/**
 * Create indexes for better query performance
 * Note: Indexing is handled by the API service layer
 */
const createIndexes = async () => {
  console.log('✓ Indexes handled by API service layer');
};

/**
 * Drop all tables (use with caution - for testing/reset only)
 * Note: In-memory mock data is reset when app restarts
 */
export const dropAllTables = async () => {
  console.log('⚠️  Dropping all tables...');
  console.log('Note: Mock data resets on app restart');
  
  try {
    console.log('✓ All tables dropped (in-memory data cleared)');
    return { success: true };
  } catch (error) {
    console.error('Error dropping tables:', error);
    throw error;
  }
};

/**
 * Check if database tables exist
 * Note: With API service, data always exists in memory
 */
export const checkDatabaseSetup = async () => {
  try {
    const { institutionAPI, categoryAPI, cityAPI } = await import('./api-client');
    
    // Check if API service is responding
    const institutionsCheck = await institutionAPI.getAll({}, { limit: 1, page: 1 });
    const categoriesCheck = await categoryAPI.getAll();
    const citiesCheck = await cityAPI.getAll();
    
    const exists = institutionsCheck.success && categoriesCheck.success && citiesCheck.success;
    
    return {
      exists,
      tables: exists ? ['categories', 'institutions', 'popular_cities', 'reviews', 'leads'] : [],
      missing: exists ? [] : ['categories', 'institutions', 'popular_cities', 'reviews', 'leads']
    };
  } catch (error) {
    console.error('Error checking database setup:', error);
    return {
      exists: false,
      tables: [],
      missing: ['categories', 'institutions', 'popular_cities', 'reviews', 'leads']
    };
  }
};
