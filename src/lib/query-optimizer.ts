/**
 * Database Query Optimization Utilities
 * Implements indexing strategies, query caching, and performance monitoring
 */

// Query result cache with TTL
interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

class QueryCache {
  private cache: Map<string, CacheEntry<any>> = new Map();
  private maxSize: number = 100;

  set<T>(key: string, data: T, ttl: number = 300000): void {
    // Clean up expired entries if cache is full
    if (this.cache.size >= this.maxSize) {
      this.cleanup();
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) return null;
    
    // Check if entry has expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.data as T;
  }

  has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;
    
    // Check expiration
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return false;
    }
    
    return true;
  }

  invalidate(pattern?: string): void {
    if (!pattern) {
      this.cache.clear();
      return;
    }

    // Invalidate keys matching pattern
    const regex = new RegExp(pattern);
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.cache.delete(key);
      }
    }
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key);
      }
    }

    // If still full, remove oldest entries
    if (this.cache.size >= this.maxSize) {
      const entries = Array.from(this.cache.entries());
      entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
      const toRemove = entries.slice(0, Math.floor(this.maxSize * 0.2));
      toRemove.forEach(([key]) => this.cache.delete(key));
    }
  }

  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      keys: Array.from(this.cache.keys())
    };
  }
}

// Singleton cache instance
export const queryCache = new QueryCache();

/**
 * Generate cache key from query parameters
 */
export function generateCacheKey(
  collection: string,
  filters: Record<string, any>,
  options: Record<string, any> = {}
): string {
  const filterStr = JSON.stringify(filters, Object.keys(filters).sort());
  const optionsStr = JSON.stringify(options, Object.keys(options).sort());
  return `${collection}:${filterStr}:${optionsStr}`;
}

/**
 * Cached query wrapper
 */
export async function cachedQuery<T>(
  key: string,
  queryFn: () => Promise<T>,
  ttl: number = 300000
): Promise<T> {
  // Check cache first
  const cached = queryCache.get<T>(key);
  if (cached !== null) {
    return cached;
  }

  // Execute query
  const result = await queryFn();
  
  // Cache result
  queryCache.set(key, result, ttl);
  
  return result;
}

/**
 * Query performance monitoring
 */
export class QueryPerformanceMonitor {
  private metrics: Map<string, {
    count: number;
    totalTime: number;
    avgTime: number;
    minTime: number;
    maxTime: number;
  }> = new Map();

  startQuery(queryName: string): () => void {
    const startTime = performance.now();

    return () => {
      const endTime = performance.now();
      const duration = endTime - startTime;
      this.recordMetric(queryName, duration);
    };
  }

  private recordMetric(queryName: string, duration: number): void {
    const existing = this.metrics.get(queryName);

    if (!existing) {
      this.metrics.set(queryName, {
        count: 1,
        totalTime: duration,
        avgTime: duration,
        minTime: duration,
        maxTime: duration
      });
    } else {
      existing.count++;
      existing.totalTime += duration;
      existing.avgTime = existing.totalTime / existing.count;
      existing.minTime = Math.min(existing.minTime, duration);
      existing.maxTime = Math.max(existing.maxTime, duration);
    }
  }

  getMetrics() {
    return Array.from(this.metrics.entries()).map(([name, stats]) => ({
      query: name,
      ...stats
    }));
  }

  getSlowestQueries(limit: number = 10) {
    return this.getMetrics()
      .sort((a, b) => b.avgTime - a.avgTime)
      .slice(0, limit);
  }

  reset(): void {
    this.metrics.clear();
  }
}

export const queryMonitor = new QueryPerformanceMonitor();

/**
 * Optimized query builder with automatic indexing hints
 */
export class OptimizedQueryBuilder {
  /**
   * Build optimized where clause with index hints
   */
  static buildWhereClause(filters: Record<string, any>): Record<string, any> {
    const optimized: Record<string, any> = {};

    // Prioritize indexed fields (status, category, city, state)
    const indexedFields = ['status', 'category', 'city', 'state', 'is_featured', 'user_id'];
    
    for (const field of indexedFields) {
      if (filters[field] !== undefined) {
        optimized[field] = filters[field];
      }
    }

    // Add remaining filters
    for (const [key, value] of Object.entries(filters)) {
      if (!indexedFields.includes(key)) {
        optimized[key] = value;
      }
    }

    return optimized;
  }

  /**
   * Suggest indexes for common queries
   */
  static suggestIndexes(queryPattern: string): string[] {
    const suggestions: string[] = [];

    if (queryPattern.includes('category')) {
      suggestions.push('CREATE INDEX idx_category ON institutions(category)');
    }
    if (queryPattern.includes('city') || queryPattern.includes('state')) {
      suggestions.push('CREATE INDEX idx_location ON institutions(city, state)');
    }
    if (queryPattern.includes('status')) {
      suggestions.push('CREATE INDEX idx_status ON institutions(status)');
    }
    if (queryPattern.includes('is_featured')) {
      suggestions.push('CREATE INDEX idx_featured ON institutions(is_featured)');
    }
    if (queryPattern.includes('user_id')) {
      suggestions.push('CREATE INDEX idx_user_id ON institutions(user_id)');
    }
    if (queryPattern.includes('rating')) {
      suggestions.push('CREATE INDEX idx_rating ON institutions(rating)');
    }

    return suggestions;
  }
}

/**
 * Batch query optimizer - executes multiple queries efficiently
 */
export class BatchQueryOptimizer {
  private queue: Array<{
    key: string;
    queryFn: () => Promise<any>;
    resolve: (value: any) => void;
    reject: (error: any) => void;
  }> = [];

  private batchTimeout: NodeJS.Timeout | null = null;
  private batchDelay: number = 50; // 50ms delay to batch queries

  async enqueue<T>(key: string, queryFn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push({ key, queryFn, resolve, reject });

      if (this.batchTimeout) {
        clearTimeout(this.batchTimeout);
      }

      this.batchTimeout = setTimeout(() => {
        this.executeBatch();
      }, this.batchDelay);
    });
  }

  private async executeBatch(): Promise<void> {
    const batch = [...this.queue];
    this.queue = [];
    this.batchTimeout = null;

    // Group by similar query patterns for optimization
    const results = await Promise.allSettled(
      batch.map(item => item.queryFn())
    );

    results.forEach((result, index) => {
      const item = batch[index];
      if (result.status === 'fulfilled') {
        item.resolve(result.value);
      } else {
        item.reject(result.reason);
      }
    });
  }
}

export const batchOptimizer = new BatchQueryOptimizer();

/**
 * Prefetch strategy for common queries
 */
export class QueryPrefetcher {
  private prefetchMap: Map<string, Promise<any>> = new Map();

  prefetch<T>(key: string, queryFn: () => Promise<T>): void {
    if (this.prefetchMap.has(key)) return;

    const promise = queryFn().catch(error => {
      console.warn('Prefetch failed for', key, error);
      this.prefetchMap.delete(key);
      return null;
    });

    this.prefetchMap.set(key, promise);

    // Auto-cleanup after 5 minutes
    setTimeout(() => {
      this.prefetchMap.delete(key);
    }, 300000);
  }

  async get<T>(key: string): Promise<T | null> {
    const promise = this.prefetchMap.get(key);
    if (!promise) return null;

    try {
      return await promise;
    } catch {
      return null;
    }
  }

  has(key: string): boolean {
    return this.prefetchMap.has(key);
  }

  clear(): void {
    this.prefetchMap.clear();
  }
}

export const queryPrefetcher = new QueryPrefetcher();
