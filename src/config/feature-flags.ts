/**
 * Feature Flags Configuration
 * 
 * Centralized feature toggle system for enabling/disabling features
 * and controlling data sources (API vs Mock data)
 */

export interface FeatureFlags {
  // Data Source Toggles
  USE_MOCK_INSTITUTIONS: boolean;
  USE_MOCK_CATEGORIES: boolean;
  USE_MOCK_CITIES: boolean;
  USE_MOCK_REVIEWS: boolean;
  USE_MOCK_BLOGS: boolean;
  USE_MOCK_FAQS: boolean;
  USE_MOCK_USERS: boolean;
  USE_MOCK_LEADS: boolean;
  USE_MOCK_ANALYTICS: boolean;
  USE_MOCK_COURSES: boolean;
  
  // Feature Toggles
  ENABLE_SEARCH: boolean;
  ENABLE_FILTERS: boolean;
  ENABLE_REVIEWS: boolean;
  ENABLE_COMPARISON: boolean;
  ENABLE_FAVORITES: boolean;
  ENABLE_LEAD_CAPTURE: boolean;
  ENABLE_ANALYTICS: boolean;
  ENABLE_MONETIZATION: boolean;
  ENABLE_SOCIAL_SHARE: boolean;
  ENABLE_PWA: boolean;
  ENABLE_OFFLINE: boolean;
  ENABLE_AUTH: boolean;
  ENABLE_ADMIN: boolean;
  ENABLE_INSTITUTION_ADMIN: boolean;
  ENABLE_EMAIL_NOTIFICATIONS: boolean;
  ENABLE_WEATHER_WIDGET: boolean;
  ENABLE_MAPS: boolean;
  ENABLE_SEO: boolean;
}

/**
 * Default feature flags configuration
 * Can be overridden by environment variables
 */
export const defaultFeatureFlags: FeatureFlags = {
  // Data Source Toggles (fallback to mock if API fails)
  USE_MOCK_INSTITUTIONS: import.meta.env.VITE_USE_MOCK_INSTITUTIONS === 'true' || false,
  USE_MOCK_CATEGORIES: import.meta.env.VITE_USE_MOCK_CATEGORIES === 'true' || false,
  USE_MOCK_CITIES: import.meta.env.VITE_USE_MOCK_CITIES === 'true' || false,
  USE_MOCK_REVIEWS: import.meta.env.VITE_USE_MOCK_REVIEWS === 'true' || false,
  USE_MOCK_BLOGS: import.meta.env.VITE_USE_MOCK_BLOGS === 'true' || false,
  USE_MOCK_FAQS: import.meta.env.VITE_USE_MOCK_FAQS === 'true' || false,
  USE_MOCK_USERS: import.meta.env.VITE_USE_MOCK_USERS === 'true' || false,
  USE_MOCK_LEADS: import.meta.env.VITE_USE_MOCK_LEADS === 'true' || false,
  USE_MOCK_ANALYTICS: import.meta.env.VITE_USE_MOCK_ANALYTICS === 'true' || false,
  USE_MOCK_COURSES: import.meta.env.VITE_USE_MOCK_COURSES === 'true' || false,
  
  // Feature Toggles
  ENABLE_SEARCH: true,
  ENABLE_FILTERS: true,
  ENABLE_REVIEWS: true,
  ENABLE_COMPARISON: true,
  ENABLE_FAVORITES: true,
  ENABLE_LEAD_CAPTURE: true,
  ENABLE_ANALYTICS: true,
  ENABLE_MONETIZATION: true,
  ENABLE_SOCIAL_SHARE: true,
  ENABLE_PWA: true,
  ENABLE_OFFLINE: true,
  ENABLE_AUTH: true,
  ENABLE_ADMIN: true,
  ENABLE_INSTITUTION_ADMIN: true,
  ENABLE_EMAIL_NOTIFICATIONS: true,
  ENABLE_WEATHER_WIDGET: true,
  ENABLE_MAPS: true,
  ENABLE_SEO: true,
};

/**
 * Get current feature flags with runtime overrides
 */
export function getFeatureFlags(): FeatureFlags {
  return {
    ...defaultFeatureFlags,
    // Add runtime overrides from localStorage if needed
    ...getLocalStorageOverrides(),
  };
}

/**
 * Get feature flag overrides from localStorage (for development/testing)
 */
function getLocalStorageOverrides(): Partial<FeatureFlags> {
  try {
    const overrides = localStorage.getItem('featureFlagOverrides');
    return overrides ? JSON.parse(overrides) : {};
  } catch {
    return {};
  }
}

/**
 * Set feature flag override in localStorage (for development/testing)
 */
export function setFeatureFlagOverride(flag: keyof FeatureFlags, value: boolean): void {
  const overrides = getLocalStorageOverrides();
  overrides[flag] = value;
  localStorage.setItem('featureFlagOverrides', JSON.stringify(overrides));
}

/**
 * Clear all feature flag overrides
 */
export function clearFeatureFlagOverrides(): void {
  localStorage.removeItem('featureFlagOverrides');
}

/**
 * Check if a specific feature is enabled
 */
export function isFeatureEnabled(flag: keyof FeatureFlags): boolean {
  return getFeatureFlags()[flag];
}

/**
 * Fallback mode detection
 * Returns true if we should use mock data due to API unavailability
 */
export function shouldUseMockData(dataType: keyof Pick<FeatureFlags, 
  'USE_MOCK_INSTITUTIONS' | 'USE_MOCK_CATEGORIES' | 'USE_MOCK_CITIES' | 
  'USE_MOCK_REVIEWS' | 'USE_MOCK_BLOGS' | 'USE_MOCK_FAQS' |
  'USE_MOCK_USERS' | 'USE_MOCK_LEADS' | 'USE_MOCK_ANALYTICS' | 'USE_MOCK_COURSES'
>): boolean {
  const flags = getFeatureFlags();
  return flags[dataType];
}
