/**
 * Advanced Caching Strategies
 * Implements multi-layer caching with React Query integration
 */

import { QueryClient } from '@tanstack/react-query';

/**
 * React Query configuration with optimized defaults
 */
export const queryClientConfig = {
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 1,
    },
  },
};

export const queryClient = new QueryClient(queryClientConfig);

/**
 * Cache key factories for consistent key generation
 */
export const cacheKeys = {
  // Institutions
  institutions: {
    all: ['institutions'] as const,
    lists: () => [...cacheKeys.institutions.all, 'list'] as const,
    list: (filters: Record<string, any>) => 
      [...cacheKeys.institutions.lists(), filters] as const,
    details: () => [...cacheKeys.institutions.all, 'detail'] as const,
    detail: (id: string) => [...cacheKeys.institutions.details(), id] as const,
    featured: () => [...cacheKeys.institutions.all, 'featured'] as const,
    search: (query: string) => 
      [...cacheKeys.institutions.all, 'search', query] as const,
  },

  // Categories
  categories: {
    all: ['categories'] as const,
    list: () => [...cacheKeys.categories.all, 'list'] as const,
    detail: (id: string) => [...cacheKeys.categories.all, 'detail', id] as const,
  },

  // Cities
  cities: {
    all: ['cities'] as const,
    popular: () => [...cacheKeys.cities.all, 'popular'] as const,
    byState: (state: string) => 
      [...cacheKeys.cities.all, 'state', state] as const,
  },

  // Reviews
  reviews: {
    all: ['reviews'] as const,
    byInstitution: (institutionId: string) => 
      [...cacheKeys.reviews.all, 'institution', institutionId] as const,
    byUser: (userId: string) => 
      [...cacheKeys.reviews.all, 'user', userId] as const,
  },

  // Analytics
  analytics: {
    all: ['analytics'] as const,
    dashboard: () => [...cacheKeys.analytics.all, 'dashboard'] as const,
    institution: (id: string) => 
      [...cacheKeys.analytics.all, 'institution', id] as const,
  },
};

/**
 * Cache invalidation strategies
 */
export const cacheInvalidation = {
  // Invalidate institution-related caches
  invalidateInstitutions: async () => {
    await queryClient.invalidateQueries({ 
      queryKey: cacheKeys.institutions.all 
    });
  },

  // Invalidate specific institution
  invalidateInstitution: async (id: string) => {
    await queryClient.invalidateQueries({ 
      queryKey: cacheKeys.institutions.detail(id) 
    });
    await queryClient.invalidateQueries({ 
      queryKey: cacheKeys.institutions.lists() 
    });
  },

  // Invalidate reviews for an institution
  invalidateInstitutionReviews: async (institutionId: string) => {
    await queryClient.invalidateQueries({ 
      queryKey: cacheKeys.reviews.byInstitution(institutionId) 
    });
    // Also invalidate the institution to update review count
    await queryClient.invalidateQueries({ 
      queryKey: cacheKeys.institutions.detail(institutionId) 
    });
  },

  // Invalidate all caches (use sparingly)
  invalidateAll: async () => {
    await queryClient.invalidateQueries();
  },
};

/**
 * Prefetch strategies for better UX
 */
export const cachePrefetch = {
  // Prefetch institution details when hovering over card
  prefetchInstitution: async (id: string, fetchFn: () => Promise<any>) => {
    await queryClient.prefetchQuery({
      queryKey: cacheKeys.institutions.detail(id),
      queryFn: fetchFn,
      staleTime: 5 * 60 * 1000,
    });
  },

  // Prefetch next page of results
  prefetchNextPage: async (
    filters: Record<string, any>,
    page: number,
    fetchFn: () => Promise<any>
  ) => {
    await queryClient.prefetchQuery({
      queryKey: cacheKeys.institutions.list({ ...filters, page: page + 1 }),
      queryFn: fetchFn,
      staleTime: 3 * 60 * 1000,
    });
  },

  // Prefetch categories on app load
  prefetchCategories: async (fetchFn: () => Promise<any>) => {
    await queryClient.prefetchQuery({
      queryKey: cacheKeys.categories.list(),
      queryFn: fetchFn,
      staleTime: 30 * 60 * 1000, // 30 minutes - categories rarely change
    });
  },

  // Prefetch popular cities
  prefetchPopularCities: async (fetchFn: () => Promise<any>) => {
    await queryClient.prefetchQuery({
      queryKey: cacheKeys.cities.popular(),
      queryFn: fetchFn,
      staleTime: 30 * 60 * 1000,
    });
  },
};

/**
 * LocalStorage cache for persistent data
 */
export class PersistentCache {
  private prefix = 'edufinder_cache_';

  set<T>(key: string, data: T, expiryMs?: number): void {
    const item = {
      data,
      timestamp: Date.now(),
      expiry: expiryMs ? Date.now() + expiryMs : null,
    };

    try {
      localStorage.setItem(this.prefix + key, JSON.stringify(item));
    } catch (error) {
      console.warn('Failed to cache to localStorage:', error);
    }
  }

  get<T>(key: string): T | null {
    try {
      const itemStr = localStorage.getItem(this.prefix + key);
      if (!itemStr) return null;

      const item = JSON.parse(itemStr);
      
      // Check expiry
      if (item.expiry && Date.now() > item.expiry) {
        this.remove(key);
        return null;
      }

      return item.data as T;
    } catch (error) {
      console.warn('Failed to read from localStorage:', error);
      return null;
    }
  }

  remove(key: string): void {
    try {
      localStorage.removeItem(this.prefix + key);
    } catch (error) {
      console.warn('Failed to remove from localStorage:', error);
    }
  }

  clear(): void {
    try {
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith(this.prefix)) {
          localStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.warn('Failed to clear localStorage:', error);
    }
  }

  getSize(): number {
    let size = 0;
    try {
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith(this.prefix)) {
          size += localStorage.getItem(key)?.length || 0;
        }
      });
    } catch (error) {
      console.warn('Failed to calculate cache size:', error);
    }
    return size;
  }
}

export const persistentCache = new PersistentCache();

/**
 * Service Worker Cache API wrapper (for PWA support)
 */
export class ServiceWorkerCache {
  private cacheName = 'edufinder-v1';

  async cacheAssets(urls: string[]): Promise<void> {
    if (!('caches' in window)) return;

    try {
      const cache = await caches.open(this.cacheName);
      await cache.addAll(urls);
    } catch (error) {
      console.warn('Failed to cache assets:', error);
    }
  }

  async getCachedResponse(url: string): Promise<Response | null> {
    if (!('caches' in window)) return null;

    try {
      const cache = await caches.open(this.cacheName);
      return await cache.match(url) || null;
    } catch (error) {
      console.warn('Failed to get cached response:', error);
      return null;
    }
  }

  async clearCache(): Promise<void> {
    if (!('caches' in window)) return;

    try {
      await caches.delete(this.cacheName);
    } catch (error) {
      console.warn('Failed to clear cache:', error);
    }
  }

  async getCacheSize(): Promise<number> {
    if (!('caches' in window || !('storage' in navigator))) return 0;

    try {
      const estimate = await navigator.storage.estimate();
      return estimate.usage || 0;
    } catch (error) {
      console.warn('Failed to estimate cache size:', error);
      return 0;
    }
  }
}

export const swCache = new ServiceWorkerCache();

/**
 * Memory cache for frequently accessed data
 */
export class MemoryCache {
  private cache: Map<string, {
    data: any;
    timestamp: number;
    hits: number;
  }> = new Map();

  private maxSize = 50;
  private ttl = 60000; // 1 minute

  set(key: string, data: any): void {
    // Cleanup if at capacity
    if (this.cache.size >= this.maxSize) {
      this.evictLRU();
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      hits: 0,
    });
  }

  get(key: string): any | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    // Check TTL
    if (Date.now() - entry.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }

    // Increment hit counter
    entry.hits++;
    return entry.data;
  }

  has(key: string): boolean {
    return this.cache.has(key);
  }

  clear(): void {
    this.cache.clear();
  }

  private evictLRU(): void {
    // Remove least recently used items (lowest hit count + oldest)
    const entries = Array.from(this.cache.entries());
    entries.sort((a, b) => {
      // Sort by hits first, then by age
      const hitDiff = a[1].hits - b[1].hits;
      if (hitDiff !== 0) return hitDiff;
      return a[1].timestamp - b[1].timestamp;
    });

    // Remove bottom 20%
    const toRemove = Math.floor(this.maxSize * 0.2);
    entries.slice(0, toRemove).forEach(([key]) => {
      this.cache.delete(key);
    });
  }

  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      entries: Array.from(this.cache.entries()).map(([key, value]) => ({
        key,
        hits: value.hits,
        age: Date.now() - value.timestamp,
      })),
    };
  }
}

export const memoryCache = new MemoryCache();

/**
 * Smart cache strategy selector
 */
export function getCacheStrategy(dataType: string): {
  storage: 'memory' | 'localStorage' | 'indexedDB' | 'serviceWorker';
  ttl: number;
} {
  const strategies: Record<string, any> = {
    'static': { storage: 'serviceWorker', ttl: 86400000 }, // 24 hours
    'categories': { storage: 'localStorage', ttl: 3600000 }, // 1 hour
    'cities': { storage: 'localStorage', ttl: 3600000 },
    'institutions': { storage: 'memory', ttl: 300000 }, // 5 minutes
    'reviews': { storage: 'memory', ttl: 180000 }, // 3 minutes
    'search': { storage: 'memory', ttl: 60000 }, // 1 minute
    'analytics': { storage: 'memory', ttl: 300000 },
  };

  return strategies[dataType] || { storage: 'memory', ttl: 300000 };
}
