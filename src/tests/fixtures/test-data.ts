// Test data fixtures for consistent testing

export const testUser = {
  email: 'testuser@example.com',
  password: 'TestPassword123!',
  displayName: 'Test User',
  phone: '+91-9999999999',
}

export const invalidUser = {
  email: 'invalid-email',
  password: 'weak',
}

export const adminUser = {
  email: 'admin@edufinder.com',
  password: 'AdminPassword123!',
  displayName: 'Admin User',
  role: 'admin',
}

export const institutionUser = {
  email: 'institution@example.com',
  password: 'InstPassword123!',
  displayName: 'Institution Admin',
  role: 'institution',
  institutionId: 'inst123',
}

export const testInstitution = {
  name: 'Test University',
  city: 'Delhi',
  state: 'Delhi',
  category: 'University',
  board: 'UGC',
  fees: 150000,
  description: 'A test university for testing purposes',
  courses: ['B.Tech', 'M.Tech', 'MBA'],
  facilities: ['Library', 'Lab', 'Sports', 'Hostel'],
  rating: 4.5,
  hostel: true,
  mode: 'offline',
}

export const testReview = {
  rating: 5,
  title: 'Great institution',
  comment: 'Excellent faculty and infrastructure',
  anonymous: false,
}

export const testComparison = {
  institutions: ['inst1', 'inst2', 'inst3'],
  criteria: ['fees', 'rating', 'facilities'],
}

export const testSearch = {
  query: 'Delhi University',
  filters: {
    category: 'University',
    city: 'Delhi',
    minFees: 0,
    maxFees: 500000,
  },
}

export const performanceMetrics = {
  homePageLoadTime: 3000,
  searchResultsRenderTime: 1000,
  filterResponseTime: 500,
  javaScriptHeapLimit: 50 * 1024 * 1024, // 50MB
  bundleSizeLimit: 10 * 1024 * 1024, // 10MB
  clsThreshold: 0.1,
}
