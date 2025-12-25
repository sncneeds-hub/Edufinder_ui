/**
 * CDN Optimization Utilities
 * Handles CDN configuration, image optimization, and asset delivery
 */

/**
 * CDN Configuration
 */
export const CDN_CONFIG = {
  // Primary CDN (can be configured for Cloudflare, Fastly, etc.)
  baseUrl: import.meta.env.VITE_CDN_URL || '',
  
  // Image CDN for optimized image delivery
  imageUrl: import.meta.env.VITE_IMAGE_CDN_URL || '',
  
  // Static assets CDN
  staticUrl: import.meta.env.VITE_STATIC_CDN_URL || '',
  
  // Enable CDN (can be toggled for development)
  enabled: import.meta.env.VITE_ENABLE_CDN === 'true' || false,
};

/**
 * Get CDN URL for an asset
 */
export function getCDNUrl(path: string, type: 'image' | 'static' | 'default' = 'default'): string {
  if (!CDN_CONFIG.enabled) return path;

  const baseUrl = 
    type === 'image' ? CDN_CONFIG.imageUrl :
    type === 'static' ? CDN_CONFIG.staticUrl :
    CDN_CONFIG.baseUrl;

  if (!baseUrl) return path;

  // Remove leading slash if present
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  
  return `${baseUrl}/${cleanPath}`;
}

/**
 * Image optimization parameters
 */
export interface ImageOptimizationParams {
  width?: number;
  height?: number;
  quality?: number;
  format?: 'webp' | 'avif' | 'jpg' | 'png' | 'auto';
  fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';
  blur?: number;
  sharpen?: boolean;
}

/**
 * Generate optimized image URL (works with common CDN providers)
 */
export function getOptimizedImageUrl(
  src: string,
  params: ImageOptimizationParams = {}
): string {
  const {
    width,
    height,
    quality = 85,
    format = 'auto',
    fit = 'cover',
  } = params;

  // If CDN is not enabled or no image CDN URL, return original
  if (!CDN_CONFIG.enabled || !CDN_CONFIG.imageUrl) {
    return src;
  }

  // Build query parameters for image transformation
  const searchParams = new URLSearchParams();
  
  if (width) searchParams.set('w', width.toString());
  if (height) searchParams.set('h', height.toString());
  searchParams.set('q', quality.toString());
  searchParams.set('f', format);
  searchParams.set('fit', fit);

  const cdnUrl = getCDNUrl(src, 'image');
  return `${cdnUrl}?${searchParams.toString()}`;
}

/**
 * Generate responsive image srcset
 */
export function generateResponsiveSrcSet(
  src: string,
  widths: number[] = [320, 640, 768, 1024, 1280, 1920]
): string {
  return widths
    .map(width => {
      const url = getOptimizedImageUrl(src, { width, format: 'webp' });
      return `${url} ${width}w`;
    })
    .join(', ');
}

/**
 * Preload critical assets
 */
export function preloadAssets(assets: Array<{
  href: string;
  as: 'image' | 'script' | 'style' | 'font';
  type?: string;
  crossOrigin?: 'anonymous' | 'use-credentials';
}>): void {
  assets.forEach(asset => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = getCDNUrl(asset.href, asset.as === 'image' ? 'image' : 'static');
    link.as = asset.as;
    
    if (asset.type) link.type = asset.type;
    if (asset.crossOrigin) link.crossOrigin = asset.crossOrigin;
    
    document.head.appendChild(link);
  });
}

/**
 * Prefetch assets for next navigation
 */
export function prefetchAssets(urls: string[]): void {
  urls.forEach(url => {
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = getCDNUrl(url, 'static');
    document.head.appendChild(link);
  });
}

/**
 * DNS prefetch for external domains
 */
export function dnsPrefetch(domains: string[]): void {
  domains.forEach(domain => {
    const link = document.createElement('link');
    link.rel = 'dns-prefetch';
    link.href = domain;
    document.head.appendChild(link);
  });
}

/**
 * Preconnect to external domains
 */
export function preconnect(domains: string[], crossOrigin: boolean = false): void {
  domains.forEach(domain => {
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = domain;
    if (crossOrigin) link.crossOrigin = 'anonymous';
    document.head.appendChild(link);
  });
}

/**
 * Image lazy loading observer
 */
export class LazyLoadObserver {
  private observer: IntersectionObserver | null = null;
  private images: Set<HTMLImageElement> = new Set();

  constructor(options: IntersectionObserverInit = {}) {
    if (typeof window !== 'undefined' && 'IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        this.handleIntersection.bind(this),
        {
          rootMargin: '50px',
          threshold: 0.01,
          ...options,
        }
      );
    }
  }

  observe(img: HTMLImageElement): void {
    if (!this.observer) {
      // Fallback: load immediately
      this.loadImage(img);
      return;
    }

    this.images.add(img);
    this.observer.observe(img);
  }

  unobserve(img: HTMLImageElement): void {
    if (this.observer) {
      this.observer.unobserve(img);
    }
    this.images.delete(img);
  }

  disconnect(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
    this.images.clear();
  }

  private handleIntersection(entries: IntersectionObserverEntry[]): void {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target as HTMLImageElement;
        this.loadImage(img);
        this.unobserve(img);
      }
    });
  }

  private loadImage(img: HTMLImageElement): void {
    const dataSrc = img.dataset.src;
    const dataSrcSet = img.dataset.srcset;

    if (dataSrc) {
      img.src = dataSrc;
      img.removeAttribute('data-src');
    }

    if (dataSrcSet) {
      img.srcset = dataSrcSet;
      img.removeAttribute('data-srcset');
    }

    img.classList.remove('lazy');
    img.classList.add('loaded');
  }
}

/**
 * Resource hints manager
 */
export class ResourceHintsManager {
  private hints: Set<string> = new Set();

  addPreload(href: string, as: string, type?: string): void {
    const key = `preload:${href}`;
    if (this.hints.has(key)) return;

    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = href;
    link.as = as;
    if (type) link.type = type;
    
    document.head.appendChild(link);
    this.hints.add(key);
  }

  addPrefetch(href: string): void {
    const key = `prefetch:${href}`;
    if (this.hints.has(key)) return;

    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = href;
    
    document.head.appendChild(link);
    this.hints.add(key);
  }

  addDNSPrefetch(domain: string): void {
    const key = `dns-prefetch:${domain}`;
    if (this.hints.has(key)) return;

    const link = document.createElement('link');
    link.rel = 'dns-prefetch';
    link.href = domain;
    
    document.head.appendChild(link);
    this.hints.add(key);
  }

  addPreconnect(domain: string, crossOrigin: boolean = false): void {
    const key = `preconnect:${domain}`;
    if (this.hints.has(key)) return;

    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = domain;
    if (crossOrigin) link.crossOrigin = 'anonymous';
    
    document.head.appendChild(link);
    this.hints.add(key);
  }

  clear(): void {
    this.hints.clear();
  }
}

export const resourceHints = new ResourceHintsManager();

/**
 * Critical CSS inlining helper
 */
export function inlineCriticalCSS(css: string): void {
  const style = document.createElement('style');
  style.textContent = css;
  style.setAttribute('data-critical', 'true');
  document.head.appendChild(style);
}

/**
 * Defer non-critical CSS loading
 */
export function loadDeferredCSS(href: string): void {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = getCDNUrl(href, 'static');
  link.media = 'print';
  link.onload = () => {
    link.media = 'all';
  };
  document.head.appendChild(link);
}

/**
 * Asset versioning helper (for cache busting)
 */
export function versionAsset(path: string, version?: string): string {
  const v = version || import.meta.env.VITE_APP_VERSION || Date.now().toString();
  const separator = path.includes('?') ? '&' : '?';
  return `${path}${separator}v=${v}`;
}

/**
 * Calculate optimal image dimensions for viewport
 */
export function getOptimalImageSize(
  containerWidth: number,
  containerHeight: number,
  devicePixelRatio: number = window.devicePixelRatio || 1
): { width: number; height: number } {
  // Round up to nearest standard size for better CDN caching
  const standardSizes = [320, 640, 768, 1024, 1280, 1920, 2560];
  
  const targetWidth = Math.ceil(containerWidth * devicePixelRatio);
  const targetHeight = Math.ceil(containerHeight * devicePixelRatio);
  
  const optimalWidth = standardSizes.find(size => size >= targetWidth) || standardSizes[standardSizes.length - 1];
  const optimalHeight = Math.ceil((optimalWidth / containerWidth) * containerHeight);
  
  return { width: optimalWidth, height: optimalHeight };
}

/**
 * Adaptive image quality based on connection speed
 */
export function getAdaptiveQuality(): number {
  if (!('connection' in navigator)) return 85;

  const connection = (navigator as any).connection;
  const effectiveType = connection?.effectiveType;

  const qualityMap: Record<string, number> = {
    'slow-2g': 50,
    '2g': 60,
    '3g': 75,
    '4g': 85,
  };

  return qualityMap[effectiveType] || 85;
}

/**
 * Monitor CDN performance
 */
export class CDNPerformanceMonitor {
  private metrics: Map<string, {
    loadTime: number;
    size: number;
    timestamp: number;
  }[]> = new Map();

  recordLoad(url: string, loadTime: number, size: number): void {
    const existing = this.metrics.get(url) || [];
    existing.push({
      loadTime,
      size,
      timestamp: Date.now(),
    });

    // Keep only last 10 entries per URL
    if (existing.length > 10) {
      existing.shift();
    }

    this.metrics.set(url, existing);
  }

  getAverageLoadTime(url: string): number {
    const entries = this.metrics.get(url);
    if (!entries || entries.length === 0) return 0;

    const sum = entries.reduce((acc, entry) => acc + entry.loadTime, 0);
    return sum / entries.length;
  }

  getSlowestAssets(limit: number = 10): Array<{
    url: string;
    avgLoadTime: number;
    totalSize: number;
  }> {
    const results: Array<any> = [];

    this.metrics.forEach((entries, url) => {
      const avgLoadTime = entries.reduce((sum, e) => sum + e.loadTime, 0) / entries.length;
      const totalSize = entries.reduce((sum, e) => sum + e.size, 0) / entries.length;
      results.push({ url, avgLoadTime, totalSize });
    });

    return results
      .sort((a, b) => b.avgLoadTime - a.avgLoadTime)
      .slice(0, limit);
  }

  clear(): void {
    this.metrics.clear();
  }
}

export const cdnMonitor = new CDNPerformanceMonitor();
