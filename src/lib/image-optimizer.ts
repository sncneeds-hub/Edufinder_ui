/**
 * Image Optimization Utilities
 * Handles WebP conversion, lazy loading, and responsive images
 */

export interface OptimizedImage {
  src: string;
  srcWebP?: string;
  alt: string;
  loading?: 'lazy' | 'eager';
  sizes?: string;
  srcSet?: string;
}

/**
 * Convert image URL to WebP format (if available)
 * Falls back to original format if WebP not supported
 */
export const getWebPUrl = (imageUrl: string): string => {
  if (!imageUrl) return '';
  
  // If already a data URL or blob, return as-is
  if (imageUrl.startsWith('data:') || imageUrl.startsWith('blob:')) {
    return imageUrl;
  }
  
  // Convert common formats to WebP
  const urlObj = new URL(imageUrl, typeof window !== 'undefined' ? window.location.origin : 'https://example.com');
  const pathname = urlObj.pathname;
  
  // For CDN/external images, we'd need a image optimization service
  // For now, return original and let browser handle optimization
  return imageUrl;
};

/**
 * Generate responsive image srcSet for different screen sizes
 */
export const generateSrcSet = (baseUrl: string, sizes: number[] = [320, 640, 1024, 1280]): string => {
  if (!baseUrl) return '';
  
  return sizes.map(size => {
    // For external APIs like Cloudinary or similar, append size param
    // This is a placeholder - adjust based on your image service
    return `${baseUrl}?w=${size} ${size}w`;
  }).join(', ');
};

/**
 * Get optimized image object with WebP and responsive variants
 */
export const getOptimizedImage = (
  imageUrl: string,
  alt: string,
  options: {
    loading?: 'lazy' | 'eager';
    sizes?: string;
    webp?: boolean;
  } = {}
): OptimizedImage => {
  const { loading = 'lazy', sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 100vw', webp = true } = options;
  
  return {
    src: imageUrl,
    srcWebP: webp ? getWebPUrl(imageUrl) : undefined,
    alt,
    loading,
    sizes,
    srcSet: generateSrcSet(imageUrl),
  };
};

/**
 * Picture element component helper
 * Returns JSX for responsive images with WebP support
 */
export const buildPictureElement = (
  imageUrl: string,
  alt: string,
  className?: string
) => {
  const webpUrl = getWebPUrl(imageUrl);
  
  return {
    primary: {
      src: imageUrl,
      alt,
      className,
    },
    webp: {
      srcSet: webpUrl,
      type: 'image/webp',
    }
  };
};

/**
 * Lazy load intersection observer configuration
 */
export const lazyLoadConfig = {
  root: null,
  rootMargin: '50px',
  threshold: 0.01,
};

/**
 * Image format detection
 */
export const supportsWebP = (): boolean => {
  if (typeof window === 'undefined') return false;
  
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  
  try {
    return canvas.toDataURL('image/webp').indexOf('image/webp') === 5;
  } catch {
    return false;
  }
};

/**
 * Get cache-busting query param for image updates
 */
export const getCacheBustParam = (imageUrl: string): string => {
  if (!imageUrl) return '';
  
  // If URL already has params, append with &
  const separator = imageUrl.includes('?') ? '&' : '?';
  return `${separator}v=${Math.floor(Date.now() / (1000 * 60 * 60))}`; // Cache for 1 hour
};

/**
 * Compress image URL for thumbnails (responsive)
 */
export const getThumbnailUrl = (imageUrl: string, width: number = 300, height: number = 300): string => {
  if (!imageUrl) return '';
  
  // For local/relative images
  if (!imageUrl.startsWith('http')) {
    return imageUrl;
  }
  
  // For external images, add size params
  const separator = imageUrl.includes('?') ? '&' : '?';
  return `${imageUrl}${separator}w=${width}&h=${height}&fit=crop`;
};

/**
 * Preload critical images for performance
 */
export const preloadImage = (imageUrl: string): void => {
  if (typeof window === 'undefined') return;
  
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.href = imageUrl;
  document.head.appendChild(link);
};

/**
 * Prefetch images for upcoming pages
 */
export const prefetchImage = (imageUrl: string): void => {
  if (typeof window === 'undefined') return;
  
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.as = 'image';
  link.href = imageUrl;
  document.head.appendChild(link);
};
