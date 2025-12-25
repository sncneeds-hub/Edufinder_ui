/**
 * URL Utilities for SEO
 * Handles canonical URLs, parameter normalization, and tracking
 */

export interface CanonicalUrlOptions {
  baseUrl?: string;
  ignoreParams?: string[];
  ignoreHash?: boolean;
}

/**
 * Get site base URL
 */
export const getSiteUrl = (): string => {
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  // Fallback for SSR
  return 'https://edufinder-india-v5-fv3dmol2.sites.blink.new';
};

/**
 * Generate canonical URL
 * Removes tracking params, sorts query params, and normalizes path
 */
export const getCanonicalUrl = (
  path?: string,
  options: CanonicalUrlOptions = {}
): string => {
  const baseUrl = options.baseUrl || getSiteUrl();
  const currentPath = path || (typeof window !== 'undefined' ? window.location.pathname : '/');
  const ignoreParams = options.ignoreParams || ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'];
  const ignoreHash = options.ignoreHash !== false;

  try {
    // Use current URL if no path provided
    let url = new URL(currentPath, baseUrl);

    // Remove tracking parameters
    const searchParams = new URLSearchParams(url.search);
    ignoreParams.forEach(param => {
      searchParams.delete(param);
    });

    // Sort parameters for consistency
    const sortedParams = new URLSearchParams([...searchParams.entries()].sort());

    // Rebuild URL
    url.search = sortedParams.toString();
    
    // Remove hash if configured
    if (ignoreHash) {
      url.hash = '';
    }

    // Remove trailing slash (except for root)
    let canonical = url.toString();
    if (canonical.endsWith('/') && canonical !== baseUrl + '/') {
      canonical = canonical.slice(0, -1);
    }

    return canonical;
  } catch (error) {
    console.error('Error generating canonical URL:', error);
    return `${baseUrl}${currentPath}`;
  }
};

/**
 * Build SEO-friendly URL slug from text
 */
export const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '-') // Replace spaces/underscores with hyphens
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
};

/**
 * Extract clean search parameters from URL
 */
export const getSearchParams = (url?: string): Record<string, string> => {
  try {
    const searchUrl = url || (typeof window !== 'undefined' ? window.location.search : '');
    const params = new URLSearchParams(searchUrl);
    const result: Record<string, string> = {};
    
    params.forEach((value, key) => {
      result[key] = value;
    });
    
    return result;
  } catch (error) {
    console.error('Error parsing search params:', error);
    return {};
  }
};

/**
 * Build query string from object
 */
export const buildQueryString = (params: Record<string, any>): string => {
  const filtered = Object.entries(params).filter(([_, value]) => {
    return value !== null && value !== undefined && value !== '';
  });

  if (filtered.length === 0) return '';

  return '?' + filtered
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&');
};

/**
 * Build SEO-friendly category URL
 */
export const buildCategoryUrl = (category: string, city?: string, course?: string, baseUrl?: string): string => {
  const base = baseUrl || getSiteUrl();
  const categorySlug = slugify(category);
  
  if (!city && !course) {
    return `${base}/${categorySlug}`;
  }
  
  if (city && !course) {
    const citySlug = slugify(city);
    return `${base}/${categorySlug}/${citySlug}`;
  }
  
  if (course && !city) {
    const courseSlug = slugify(course);
    return `${base}/${categorySlug}/courses/${courseSlug}`;
  }
  
  const citySlug = slugify(city);
  const courseSlug = slugify(course);
  return `${base}/${categorySlug}/${citySlug}/${courseSlug}`;
};

/**
 * Generate SEO meta description
 */
export const generateMetaDescription = (text: string, maxLength: number = 160): string => {
  if (text.length <= maxLength) return text;
  
  // Try to cut at a word boundary
  let truncated = text.substring(0, maxLength);
  const lastSpace = truncated.lastIndexOf(' ');
  
  if (lastSpace > maxLength - 50) {
    truncated = text.substring(0, lastSpace);
  }
  
  return truncated.trim() + '...';
};

/**
 * Generate SEO meta title
 */
export const generateMetaTitle = (text: string, maxLength: number = 60): string => {
  if (text.length <= maxLength) return text;
  
  let truncated = text.substring(0, maxLength);
  const lastSpace = truncated.lastIndexOf(' ');
  
  if (lastSpace > maxLength - 10) {
    truncated = text.substring(0, lastSpace);
  }
  
  return truncated.trim() + '...';
};

/**
 * Build Open Graph meta object
 */
export interface OpenGraphMeta {
  type: string;
  url: string;
  title: string;
  description: string;
  image?: string;
  siteName?: string;
  locale?: string;
}

export const buildOpenGraphMeta = (
  data: OpenGraphMeta
): Record<string, string> => {
  return {
    'og:type': data.type,
    'og:url': data.url,
    'og:title': data.title,
    'og:description': data.description,
    ...(data.image && { 'og:image': data.image }),
    ...(data.siteName && { 'og:site_name': data.siteName }),
    ...(data.locale && { 'og:locale': data.locale }),
  };
};

/**
 * Build Twitter Card meta object
 */
export interface TwitterCardMeta {
  card: 'summary' | 'summary_large_image' | 'app' | 'player';
  url: string;
  title: string;
  description: string;
  image?: string;
  creator?: string;
  site?: string;
}

export const buildTwitterCardMeta = (
  data: TwitterCardMeta
): Record<string, string> => {
  return {
    'twitter:card': data.card,
    'twitter:url': data.url,
    'twitter:title': data.title,
    'twitter:description': data.description,
    ...(data.image && { 'twitter:image': data.image }),
    ...(data.creator && { 'twitter:creator': data.creator }),
    ...(data.site && { 'twitter:site': data.site }),
  };
};

/**
 * Normalize URL for comparison
 */
export const normalizeUrl = (url: string): string => {
  try {
    const urlObj = new URL(url);
    
    // Remove www
    let hostname = urlObj.hostname;
    if (hostname.startsWith('www.')) {
      hostname = hostname.substring(4);
    }
    
    // Remove trailing slash
    let pathname = urlObj.pathname;
    if (pathname.endsWith('/') && pathname !== '/') {
      pathname = pathname.slice(0, -1);
    }
    
    return `${hostname}${pathname}`.toLowerCase();
  } catch {
    return url.toLowerCase();
  }
};

/**
 * Check if URL is external
 */
export const isExternalUrl = (url: string): boolean => {
  try {
    const urlObj = new URL(url, getSiteUrl());
    const currentOrigin = new URL(getSiteUrl()).origin;
    return urlObj.origin !== currentOrigin;
  } catch {
    return false;
  }
};

/**
 * Get human-readable location string
 */
export const formatLocation = (city?: string, state?: string, country?: string): string => {
  const parts = [city, state, country].filter(Boolean);
  return parts.join(', ') || 'All Locations';
};

/**
 * Extract domain from URL
 */
export const getDomain = (url: string): string => {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace('www.', '');
  } catch {
    return url;
  }
};

/**
 * Build breadcrumb items from current path
 */
export const buildBreadcrumbs = (
  path: string,
  customLabels?: Record<string, string>
): Array<{ name: string; url: string }> => {
  const segments = path.split('/').filter(Boolean);
  const breadcrumbs: Array<{ name: string; url: string }> = [];
  
  let currentPath = '';
  
  segments.forEach((segment) => {
    currentPath += '/' + segment;
    const label = customLabels?.[segment] || segment
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    
    breadcrumbs.push({
      name: label,
      url: currentPath,
    });
  });
  
  return breadcrumbs;
};
