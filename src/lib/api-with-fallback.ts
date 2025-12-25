/**
 * API Client with Fallback Support
 * 
 * Automatically falls back to mock data when:
 * 1. Feature flags enable mock mode
 * 2. API is unavailable/fails
 * 3. Network connection is lost
 */

import { 
  institutionAPI, 
  reviewAPI, 
  categoryAPI, 
  cityAPI, 
  blogAPI, 
  faqAPI, 
  userAPI, 
  leadAPI, 
  analyticsAPI, 
  courseAPI 
} from './api-client';
import { ApiResponse, PaginatedResponse, InstitutionDocument, ReviewDocument } from '@/types/api';
import { shouldUseMockData, isFeatureEnabled } from '@/config/feature-flags';
import { MockDataFallback } from '@/data/mock-fallback';
import { 
  generateMockInstitutions, 
  generateCategories, 
  generatePopularCities, 
  generateReviews 
} from './mock-data-generator';
import { MOCK_INSTITUTIONS, CATEGORIES, POPULAR_CITIES } from '@/data/mock';
import { EXTENDED_INSTITUTIONS } from '@/data/mock-extended';

// ==================== HELPER FUNCTIONS ====================

/**
 * Wraps API call with automatic fallback to mock data
 */
async function withFallback<T>(
  apiCall: () => Promise<ApiResponse<T>>,
  fallbackData: T,
  mockFlag: any
): Promise<ApiResponse<T>> {
  // Check if mock mode is enabled
  if (shouldUseMockData(mockFlag)) {
    return {
      success: true,
      data: fallbackData
    };
  }

  try {
    const response = await apiCall();
    
    // If API call failed, use fallback
    if (!response.success) {
      console.warn('API call failed, using fallback data:', response.error);
      return {
        success: true,
        data: fallbackData,
        meta: { usedFallback: true }
      };
    }

    return response;
  } catch (error) {
    console.error('API error, using fallback data:', error);
    return {
      success: true,
      data: fallbackData,
      meta: { usedFallback: true }
    };
  }
}

/**
 * Convert mock institutions to API format with pagination
 */
function paginateMockData<T>(
  data: T[],
  page: number = 1,
  limit: number = 10
): PaginatedResponse<T> {
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedData = data.slice(startIndex, endIndex);

  return {
    data: paginatedData,
    pagination: {
      page,
      limit,
      total: data.length,
      pages: Math.ceil(data.length / limit)
    }
  };
}

/**
 * Convert legacy Institution to InstitutionDocument format
 */
function convertToInstitutionDocument(institution: any): InstitutionDocument {
  return {
    _id: institution.id,
    name: institution.name,
    slug: institution.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    category: institution.category,
    location: {
      city: institution.location.city,
      state: institution.location.state,
      country: institution.location.country,
      address: institution.location.address,
      coordinates: { lat: 12.9716, lng: 77.5946 }
    },
    type: institution.type,
    rating: institution.rating,
    reviewCount: institution.reviewCount,
    media: {
      logo: institution.logo,
      banner: institution.image,
      gallery: []
    },
    courses: institution.courses.map((c: string) => ({
      name: c,
      duration: '4 Years'
    })),
    fees: institution.fees,
    facilities: institution.facilities,
    accreditation: institution.accreditation,
    description: institution.description,
    isFeatured: institution.isFeatured || false,
    isVerified: true,
    status: 'published',
    ranking: institution.ranking,
    testRequirements: institution.testRequirements,
    visaInfo: institution.visaInfo,
    contact: {
      email: `contact@${institution.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.edu`,
      phone: '+91-1234567890',
      website: `https://www.${institution.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.edu`
    },
    admissions: {
      process: 'Online application',
      deadline: 'June 2024',
      requirements: ['10+2 Pass', 'Entrance Exam']
    },
    metadata: {
      mode: 'Offline',
      hasHostel: true,
      establishedYear: 1950
    },
    stats: {
      views: Math.floor(Math.random() * 10000),
      leads: Math.floor(Math.random() * 500),
      comparisons: Math.floor(Math.random() * 1000),
      favorites: Math.floor(Math.random() * 2000)
    },
    createdAt: new Date(),
    updatedAt: new Date()
  };
}

// ==================== INSTITUTIONS API WITH FALLBACK ====================

export const institutionsWithFallback = {
  async getAll(filters: any = {}, options: any = {}) {
    const allMockInstitutions = [
      ...MOCK_INSTITUTIONS.map(convertToInstitutionDocument),
      ...EXTENDED_INSTITUTIONS.map(convertToInstitutionDocument),
      ...generateMockInstitutions(50)
    ];

    // Apply filters
    let filtered = allMockInstitutions;
    
    if (filters.category) {
      filtered = filtered.filter(i => i.category === filters.category);
    }
    if (filters.city) {
      filtered = filtered.filter(i => i.location.city === filters.city);
    }
    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(i => 
        i.name.toLowerCase().includes(search) ||
        i.description.toLowerCase().includes(search)
      );
    }

    const page = options.page || 1;
    const limit = options.limit || 10;
    const fallbackData = paginateMockData(filtered, page, limit);

    return withFallback(
      () => institutionAPI.getAll(filters, options),
      fallbackData,
      'USE_MOCK_INSTITUTIONS'
    );
  },

  async getById(id: string) {
    const allMockInstitutions = [
      ...MOCK_INSTITUTIONS.map(convertToInstitutionDocument),
      ...EXTENDED_INSTITUTIONS.map(convertToInstitutionDocument)
    ];
    const fallbackData = allMockInstitutions.find(i => i._id === id) || allMockInstitutions[0];

    return withFallback(
      () => institutionAPI.getById(id),
      fallbackData,
      'USE_MOCK_INSTITUTIONS'
    );
  },

  async getBySlug(slug: string) {
    const allMockInstitutions = [
      ...MOCK_INSTITUTIONS.map(convertToInstitutionDocument),
      ...EXTENDED_INSTITUTIONS.map(convertToInstitutionDocument)
    ];
    const fallbackData = allMockInstitutions.find(i => i.slug === slug) || allMockInstitutions[0];

    return withFallback(
      () => institutionAPI.getBySlug(slug),
      fallbackData,
      'USE_MOCK_INSTITUTIONS'
    );
  },

  async create(data: any) {
    return institutionAPI.create(data);
  },

  async update(id: string, updates: any) {
    return institutionAPI.update(id, updates);
  },

  async delete(id: string) {
    return institutionAPI.delete(id);
  },

  async updateStats(id: string, field: string, increment: number = 1) {
    return institutionAPI.updateStats(id, field, increment);
  }
};

// ==================== REVIEWS API WITH FALLBACK ====================

export const reviewsWithFallback = {
  async getByInstitution(institutionId: string, status: string = 'published') {
    const fallbackData = generateReviews(institutionId, 10);

    return withFallback(
      () => reviewAPI.getByInstitution(institutionId, status),
      fallbackData,
      'USE_MOCK_REVIEWS'
    );
  },

  async create(data: any) {
    return reviewAPI.create(data);
  },

  async updateStatus(id: string, status: any, rejectionReason?: string) {
    return reviewAPI.updateStatus(id, status, rejectionReason);
  }
};

// ==================== CATEGORIES API WITH FALLBACK ====================

export const categoriesWithFallback = {
  async getAll() {
    const fallbackData = generateCategories();

    return withFallback(
      () => categoryAPI.getAll(),
      fallbackData,
      'USE_MOCK_CATEGORIES'
    );
  },

  async create(data: any) {
    return categoryAPI.create(data);
  },

  async delete(id: string) {
    return categoryAPI.delete(id);
  }
};

// ==================== CITIES API WITH FALLBACK ====================

export const citiesWithFallback = {
  async getAll(popularOnly: boolean = false) {
    const fallbackData = generatePopularCities();

    return withFallback(
      () => cityAPI.getAll(popularOnly),
      fallbackData,
      'USE_MOCK_CITIES'
    );
  },

  async create(data: any) {
    return cityAPI.create(data);
  },

  async delete(id: string) {
    return cityAPI.delete(id);
  }
};

// ==================== BLOGS API WITH FALLBACK ====================

export const blogsWithFallback = {
  async getAll(filters: any = {}) {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const fallbackData = paginateMockData(MockDataFallback.blogs, page, limit);

    return withFallback(
      () => blogAPI.getAll(filters),
      fallbackData,
      'USE_MOCK_BLOGS'
    );
  },

  async getBySlug(slug: string) {
    const fallbackData = MockDataFallback.blogs.find(b => b.slug === slug) || MockDataFallback.blogs[0];

    return withFallback(
      () => blogAPI.getBySlug(slug),
      fallbackData,
      'USE_MOCK_BLOGS'
    );
  },

  async getCategories() {
    const fallbackData = Array.from(new Set(MockDataFallback.blogs.map(b => b.category)));

    return withFallback(
      () => blogAPI.getCategories(),
      fallbackData,
      'USE_MOCK_BLOGS'
    );
  },

  async create(data: any) {
    return blogAPI.create(data);
  },

  async update(id: string, data: any) {
    return blogAPI.update(id, data);
  },

  async delete(id: string) {
    return blogAPI.delete(id);
  }
};

// ==================== FAQS API WITH FALLBACK ====================

export const faqsWithFallback = {
  async getAll(filters: any = {}) {
    let fallbackData = MockDataFallback.faqs;
    
    if (filters.category) {
      fallbackData = fallbackData.filter(f => f.category === filters.category);
    }

    return withFallback(
      () => faqAPI.getAll(filters),
      fallbackData,
      'USE_MOCK_FAQS'
    );
  },

  async getCategories() {
    const fallbackData = Array.from(new Set(MockDataFallback.faqs.map(f => f.category)));

    return withFallback(
      () => faqAPI.getCategories(),
      fallbackData,
      'USE_MOCK_FAQS'
    );
  },

  async create(data: any) {
    return faqAPI.create(data);
  },

  async update(id: string, data: any) {
    return faqAPI.update(id, data);
  },

  async vote(id: string, type: 'helpful' | 'not_helpful') {
    return faqAPI.vote(id, type);
  },

  async delete(id: string) {
    return faqAPI.delete(id);
  }
};

// ==================== USERS API WITH FALLBACK ====================

export const usersWithFallback = {
  async getAll(page: number = 1, limit: number = 10, role?: string) {
    let filtered = MockDataFallback.users;
    
    if (role) {
      filtered = filtered.filter(u => u.role === role);
    }

    const fallbackData = paginateMockData(filtered, page, limit);

    return withFallback(
      () => userAPI.getAll(page, limit, role),
      fallbackData,
      'USE_MOCK_USERS'
    );
  },

  async getMe() {
    const fallbackData = MockDataFallback.users[0];

    return withFallback(
      () => userAPI.getMe(),
      fallbackData,
      'USE_MOCK_USERS'
    );
  },

  async update(id: string, updates: any) {
    return userAPI.update(id, updates);
  },

  async delete(id: string) {
    return userAPI.delete(id);
  }
};

// ==================== LEADS API WITH FALLBACK ====================

export const leadsWithFallback = {
  async getAll(institutionId?: string, status?: string, page: number = 1, limit: number = 10) {
    let filtered = MockDataFallback.leads;
    
    if (institutionId) {
      filtered = filtered.filter(l => l.institutionId === institutionId);
    }
    if (status) {
      filtered = filtered.filter(l => l.status === status);
    }

    const fallbackData = paginateMockData(filtered, page, limit);

    return withFallback(
      () => leadAPI.getAll(institutionId, status, page, limit),
      fallbackData,
      'USE_MOCK_LEADS'
    );
  },

  async submit(data: any) {
    return leadAPI.submit(data);
  },

  async update(id: string, updates: any) {
    return leadAPI.update(id, updates);
  }
};

// ==================== ANALYTICS API WITH FALLBACK ====================

export const analyticsWithFallback = {
  async logEvent(data: any) {
    return analyticsAPI.logEvent(data);
  },

  async getStats() {
    const fallbackData = {
      totalInstitutions: MockDataFallback.analytics.totalInstitutions,
      totalUsers: MockDataFallback.analytics.totalUsers,
      totalReviews: MockDataFallback.analytics.totalReviews,
      totalLeads: MockDataFallback.analytics.totalLeads,
      totalViews: MockDataFallback.analytics.totalViews
    };

    return withFallback(
      () => analyticsAPI.getStats(),
      fallbackData,
      'USE_MOCK_ANALYTICS'
    );
  },

  async getInstitutionsByCategory() {
    const fallbackData = MockDataFallback.analytics.institutionsByCategory;

    return withFallback(
      () => analyticsAPI.getInstitutionsByCategory(),
      fallbackData,
      'USE_MOCK_ANALYTICS'
    );
  },

  async getInstitutionsByCity(limit: number = 5) {
    const fallbackData = MockDataFallback.analytics.institutionsByCity.slice(0, limit);

    return withFallback(
      () => analyticsAPI.getInstitutionsByCity(limit),
      fallbackData,
      'USE_MOCK_ANALYTICS'
    );
  },

  async getReport(type: 'institution' | 'admin', institutionId?: string) {
    const fallbackData = {
      topInstitutions: MockDataFallback.analytics.topInstitutions,
      recentActivity: MockDataFallback.analytics.recentActivity
    };

    return withFallback(
      () => analyticsAPI.getReport(type, institutionId),
      fallbackData,
      'USE_MOCK_ANALYTICS'
    );
  }
};

// ==================== COURSES API WITH FALLBACK ====================

export const coursesWithFallback = {
  async getAll(filters: any = {}) {
    let filtered = MockDataFallback.courses;
    
    if (filters.institutionId) {
      filtered = filtered.filter(c => c.institutionId === filters.institutionId);
    }
    if (filters.level) {
      filtered = filtered.filter(c => c.level === filters.level);
    }

    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const fallbackData = paginateMockData(filtered, page, limit);

    return withFallback(
      () => courseAPI.getAll(filters),
      fallbackData,
      'USE_MOCK_COURSES'
    );
  },

  async getById(id: string) {
    const fallbackData = MockDataFallback.courses.find(c => c._id === id) || MockDataFallback.courses[0];

    return withFallback(
      () => courseAPI.getById(id),
      fallbackData,
      'USE_MOCK_COURSES'
    );
  },

  async create(data: any) {
    return courseAPI.create(data);
  },

  async update(id: string, updates: any) {
    return courseAPI.update(id, updates);
  },

  async delete(id: string) {
    return courseAPI.delete(id);
  }
};

// ==================== EXPORT ALL ====================

export const apiWithFallback = {
  institutions: institutionsWithFallback,
  reviews: reviewsWithFallback,
  categories: categoriesWithFallback,
  cities: citiesWithFallback,
  blogs: blogsWithFallback,
  faqs: faqsWithFallback,
  users: usersWithFallback,
  leads: leadsWithFallback,
  analytics: analyticsWithFallback,
  courses: coursesWithFallback
};
