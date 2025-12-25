// Mock API response handlers for testing
export const mockInstitutions = [
  {
    _id: '1',
    name: 'Delhi University',
    city: 'Delhi',
    state: 'Delhi',
    category: 'University',
    board: 'DU',
    fees: 50000,
    imageUrl: 'https://example.com/image1.jpg',
    rating: 4.5,
    reviews: 128,
    facilities: ['Library', 'Lab', 'Sports'],
    hostel: true,
  },
  {
    _id: '2',
    name: 'IIT Delhi',
    city: 'Delhi',
    state: 'Delhi',
    category: 'Engineering',
    board: 'AICTE',
    fees: 200000,
    imageUrl: 'https://example.com/image2.jpg',
    rating: 4.8,
    reviews: 256,
    facilities: ['Library', 'Lab', 'Sports', 'Hostel'],
    hostel: true,
  },
  {
    _id: '3',
    name: 'St. Xavier School',
    city: 'Mumbai',
    state: 'Maharashtra',
    category: 'School',
    board: 'CBSE',
    fees: 100000,
    imageUrl: 'https://example.com/image3.jpg',
    rating: 4.3,
    reviews: 85,
    facilities: ['Library', 'Sports', 'Music'],
    hostel: false,
  },
]

export const mockUser = {
  _id: 'user123',
  email: 'test@example.com',
  displayName: 'Test User',
  role: 'user',
  createdAt: new Date().toISOString(),
}

export const mockAuthToken = {
  accessToken: 'mock_access_token_123',
  refreshToken: 'mock_refresh_token_456',
  expiresIn: 3600,
}

export const mockSearchResults = {
  total: 3,
  page: 1,
  limit: 20,
  results: mockInstitutions,
}

export const mockFilters = {
  category: '',
  board: '',
  minFees: 0,
  maxFees: 10000000,
  city: '',
  state: '',
  hasHostel: false,
  mode: 'all',
  accreditation: '',
}

export const mockCities = [
  { _id: '1', name: 'Delhi', state: 'Delhi' },
  { _id: '2', name: 'Mumbai', state: 'Maharashtra' },
  { _id: '3', name: 'Bangalore', state: 'Karnataka' },
  { _id: '4', name: 'Chennai', state: 'Tamil Nadu' },
  { _id: '5', name: 'Kolkata', state: 'West Bengal' },
]

export const mockCategories = [
  { _id: '1', name: 'School', count: 1000 },
  { _id: '2', name: 'College', count: 500 },
  { _id: '3', name: 'University', count: 200 },
  { _id: '4', name: 'Engineering', count: 300 },
  { _id: '5', name: 'Medical', count: 100 },
]
