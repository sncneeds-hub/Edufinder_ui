/**
 * Optimized Database Wrapper
 * Integrates query optimization, caching, and performance monitoring
 */

import { 
  institutionAPI, 
  reviewAPI, 
  categoryAPI, 
  cityAPI 
} from './api-client';
import { 
  queryCache, 
  generateCacheKey, 
  cachedQuery, 
  queryMonitor,
  OptimizedQueryBuilder 
} from './query-optimizer';
import { cacheInvalidation } from './cache-strategies';

/**
 * Optimized institution queries
 */
export const optimizedInstitutionQueries = {
  /**
   * Get institutions with automatic caching and query optimization
   */
  async getInstitutions(options: {
    category?: string;
    featured?: boolean;
    city?: string;
    state?: string;
    type?: string;
    search?: string;
    limit?: number;
    status?: string;
  }) {
    const endMonitor = queryMonitor.startQuery('getInstitutions');
    
    try {
      // Build optimized filters
      const filters: any = {
        status: options.status || 'published',
        ...(options.category && { category: options.category }),
        ...(options.featured !== undefined && { isFeatured: options.featured }),
        ...(options.city && { city: options.city }),
        ...(options.state && { state: options.state }),
        ...(options.type && { type: options.type }),
        ...(options.search && { search: options.search }),
      };

      // Generate cache key
      const cacheKey = generateCacheKey('institutions', filters, { 
        limit: options.limit
      });

      // Use cached query with 5 minute TTL
      const results = await cachedQuery(
        cacheKey,
        async () => {
          const response = await institutionAPI.getAll(filters, {
            limit: options.limit || 50,
            sortBy: 'createdAt',
            sortOrder: 'desc'
          });

          return response.success ? response.data?.data || [] : [];
        },
        300000 // 5 minutes
      );

      return results;
    } finally {
      endMonitor();
    }
  },

  /**
   * Get single institution by ID with caching
   */
  async getInstitutionById(id: string) {
    const endMonitor = queryMonitor.startQuery('getInstitutionById');
    
    try {
      const cacheKey = generateCacheKey('institution', { id }, {});
      
      return await cachedQuery(
        cacheKey,
        async () => {
          const response = await institutionAPI.getById(id);
          return response.success ? response.data : null;
        },
        600000 // 10 minutes - details change less frequently
      );
    } finally {
      endMonitor();
    }
  },

  /**
   * Create institution with cache invalidation
   */
  async createInstitution(data: any) {
    const endMonitor = queryMonitor.startQuery('createInstitution');
    
    try {
      const response = await institutionAPI.create(data);
      
      if (response.success) {
        // Invalidate related caches
        queryCache.invalidate('institutions:');
        await cacheInvalidation.invalidateInstitutions();
      }
      
      return response.success ? response.data : null;
    } finally {
      endMonitor();
    }
  },

  /**
   * Update institution with cache invalidation
   */
  async updateInstitution(id: string, data: any) {
    const endMonitor = queryMonitor.startQuery('updateInstitution');
    
    try {
      const response = await institutionAPI.update(id, data);
      
      if (response.success) {
        // Invalidate specific institution and lists
        queryCache.invalidate(`institution:.*${id}`);
        queryCache.invalidate('institutions:');
        await cacheInvalidation.invalidateInstitution(id);
      }
      
      return response.success ? response.data : null;
    } finally {
      endMonitor();
    }
  },

  /**
   * Delete institution with cache invalidation
   */
  async deleteInstitution(id: string) {
    const endMonitor = queryMonitor.startQuery('deleteInstitution');
    
    try {
      const response = await institutionAPI.delete(id);
      
      if (response.success) {
        // Invalidate all related caches
        queryCache.invalidate(`institution:.*${id}`);
        queryCache.invalidate('institutions:');
        await cacheInvalidation.invalidateInstitution(id);
      }
      
      return response.success ? response.data : null;
    } finally {
      endMonitor();
    }
  },
};

/**
 * Optimized review queries
 */
export const optimizedReviewQueries = {
  /**
   * Get reviews with caching
   */
  async getReviews(institutionId: string) {
    const endMonitor = queryMonitor.startQuery('getReviews');
    
    try {
      const cacheKey = generateCacheKey('reviews', { institutionId }, {});
      
      return await cachedQuery(
        cacheKey,
        async () => {
          const response = await reviewAPI.getByInstitution(institutionId, 'published');
          return response.success ? response.data || [] : [];
        },
        180000 // 3 minutes
      );
    } finally {
      endMonitor();
    }
  },

  /**
   * Add review with cache invalidation
   */
  async addReview(review: any) {
    const endMonitor = queryMonitor.startQuery('addReview');
    
    try {
      const response = await reviewAPI.create({
        institutionId: review.institutionId,
        userId: review.userId,
        rating: review.rating,
        comment: review.comment,
        status: 'pending'
      });

      if (response.success) {
        // Invalidate reviews cache
        queryCache.invalidate(`reviews:.*${review.institutionId}`);
        await cacheInvalidation.invalidateInstitutionReviews(review.institutionId);
      }
      
      return response.success ? response.data : null;
    } finally {
      endMonitor();
    }
  },

  /**
   * Update review with cache invalidation
   */
  async updateReview(id: string, institutionId: string, updates: any) {
    const endMonitor = queryMonitor.startQuery('updateReview');
    
    try {
      // Map status if needed
      const status = updates.status as 'published' | 'pending' | 'rejected';
      const response = await reviewAPI.updateStatus(id, status, updates.rejectionReason);
      
      if (response.success) {
        // Invalidate reviews cache
        queryCache.invalidate(`reviews:.*${institutionId}`);
        await cacheInvalidation.invalidateInstitutionReviews(institutionId);
      }
      
      return response.success ? response.data : null;
    } finally {
      endMonitor();
    }
  },
};

/**
 * Optimized category queries (long cache - rarely change)
 */
export const optimizedCategoryQueries = {
  async getCategories() {
    const endMonitor = queryMonitor.startQuery('getCategories');
    
    try {
      const cacheKey = generateCacheKey('categories', {}, {});
      
      return await cachedQuery(
        cacheKey,
        async () => {
          const response = await categoryAPI.getAll();
          return response.success ? response.data || [] : [];
        },
        3600000 // 1 hour - categories rarely change
      );
    } finally {
      endMonitor();
    }
  },
};

/**
 * Optimized city queries
 */
export const optimizedCityQueries = {
  async getPopularCities() {
    const endMonitor = queryMonitor.startQuery('getPopularCities');
    
    try {
      const cacheKey = generateCacheKey('cities', { popular: true }, {});
      
      return await cachedQuery(
        cacheKey,
        async () => {
          const response = await cityAPI.getAll(true);
          return response.success ? response.data || [] : [];
        },
        3600000 // 1 hour
      );
    } finally {
      endMonitor();
    }
  },
};

/**
 * Get query performance metrics
 */
export function getQueryMetrics() {
  return {
    queries: queryMonitor.getMetrics(),
    slowestQueries: queryMonitor.getSlowestQueries(10),
    cache: queryCache.getStats(),
  };
}

/**
 * Clear all query caches (useful for debugging)
 */
export function clearAllQueryCaches() {
  queryCache.invalidate();
  cacheInvalidation.invalidateAll();
}
