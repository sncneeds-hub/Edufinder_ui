/**
 * Feature Toggle & Mock Data Usage Examples
 * 
 * This file demonstrates how to use the feature toggle system
 * and API with automatic fallback in your components
 */

import { useEffect, useState } from 'react';
import { apiWithFallback } from '@/lib/api-with-fallback';
import { isFeatureEnabled, setFeatureFlagOverride } from '@/config/feature-flags';
import { InstitutionDocument } from '@/types/api';

// ==================== EXAMPLE 1: Basic API Usage with Fallback ====================

export function InstitutionListExample() {
  const [institutions, setInstitutions] = useState<InstitutionDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [usedFallback, setUsedFallback] = useState(false);

  useEffect(() => {
    const fetchInstitutions = async () => {
      setLoading(true);
      
      // API call with automatic fallback to mock data
      const response = await apiWithFallback.institutions.getAll(
        { category: 'School' },
        { page: 1, limit: 10 }
      );

      if (response.success) {
        setInstitutions(response.data.data);
        setUsedFallback(response.meta?.usedFallback || false);
      }
      
      setLoading(false);
    };

    fetchInstitutions();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {usedFallback && (
        <div className="bg-yellow-100 p-2 mb-4 rounded">
          ⚠️ Using mock data (API unavailable)
        </div>
      )}
      
      <div className="grid gap-4">
        {institutions.map(inst => (
          <div key={inst._id} className="border p-4 rounded">
            <h3>{inst.name}</h3>
            <p>{inst.location.city}, {inst.location.state}</p>
            <p>Rating: {inst.rating}/5</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==================== EXAMPLE 2: Feature-Gated Component ====================

export function ReviewsSection({ institutionId }: { institutionId: string }) {
  const reviewsEnabled = isFeatureEnabled('ENABLE_REVIEWS');
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    if (!reviewsEnabled) return;

    const fetchReviews = async () => {
      const response = await apiWithFallback.reviews.getByInstitution(institutionId);
      if (response.success) {
        setReviews(response.data);
      }
    };

    fetchReviews();
  }, [institutionId, reviewsEnabled]);

  // Don't render if feature is disabled
  if (!reviewsEnabled) {
    return null;
  }

  return (
    <div>
      <h2>Reviews</h2>
      {reviews.map((review: any) => (
        <div key={review._id} className="border-b py-2">
          <div className="flex items-center gap-2">
            <img src={review.userAvatar} alt={review.userName} className="w-8 h-8 rounded-full" />
            <span>{review.userName}</span>
            <span>{'⭐'.repeat(review.rating)}</span>
          </div>
          <p>{review.comment}</p>
        </div>
      ))}
    </div>
  );
}

// ==================== EXAMPLE 3: Multiple Data Sources ====================

export function DashboardOverview() {
  const [stats, setStats] = useState<any>(null);
  const [topInstitutions, setTopInstitutions] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      // Fetch multiple data sources in parallel
      // Each will independently fall back to mock if API fails
      const [statsRes, categoriesRes, citiesRes] = await Promise.all([
        apiWithFallback.analytics.getStats(),
        apiWithFallback.categories.getAll(),
        apiWithFallback.cities.getAll(true)
      ]);

      if (statsRes.success) setStats(statsRes.data);
      if (categoriesRes.success) setCategories(categoriesRes.data);
      if (citiesRes.success) setCities(citiesRes.data);
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-blue-100 p-4 rounded">
            <h3 className="text-lg font-bold">{stats.totalInstitutions}</h3>
            <p>Institutions</p>
          </div>
          <div className="bg-green-100 p-4 rounded">
            <h3 className="text-lg font-bold">{stats.totalUsers}</h3>
            <p>Users</p>
          </div>
          <div className="bg-purple-100 p-4 rounded">
            <h3 className="text-lg font-bold">{stats.totalReviews}</h3>
            <p>Reviews</p>
          </div>
          <div className="bg-orange-100 p-4 rounded">
            <h3 className="text-lg font-bold">{stats.totalLeads}</h3>
            <p>Leads</p>
          </div>
        </div>
      )}

      {/* Categories */}
      <div>
        <h2 className="text-xl font-bold mb-4">Categories</h2>
        <div className="grid grid-cols-3 gap-4">
          {categories.map(cat => (
            <div key={cat._id} className="border p-4 rounded">
              <h3 className="font-semibold">{cat.title}</h3>
              <p className="text-sm text-gray-600">{cat.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Popular Cities */}
      <div>
        <h2 className="text-xl font-bold mb-4">Popular Cities</h2>
        <div className="grid grid-cols-3 gap-4">
          {cities.map(city => (
            <div key={city._id} className="border p-4 rounded">
              <h3 className="font-semibold">{city.name}</h3>
              <p className="text-sm text-gray-600">{city.state}</p>
              <p className="text-xs text-gray-500">{city.institutionCount} institutions</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==================== EXAMPLE 4: Conditional Features ====================

export function InstitutionDetailPage({ institutionId }: { institutionId: string }) {
  const [institution, setInstitution] = useState<InstitutionDocument | null>(null);
  
  const showComparison = isFeatureEnabled('ENABLE_COMPARISON');
  const showFavorites = isFeatureEnabled('ENABLE_FAVORITES');
  const showLeadCapture = isFeatureEnabled('ENABLE_LEAD_CAPTURE');
  const showSocialShare = isFeatureEnabled('ENABLE_SOCIAL_SHARE');
  const showMaps = isFeatureEnabled('ENABLE_MAPS');

  useEffect(() => {
    const fetchInstitution = async () => {
      const response = await apiWithFallback.institutions.getById(institutionId);
      if (response.success) {
        setInstitution(response.data);
      }
    };

    fetchInstitution();
  }, [institutionId]);

  if (!institution) return <div>Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header with conditional actions */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{institution.name}</h1>
        
        <div className="flex gap-2">
          {showComparison && (
            <button className="px-4 py-2 bg-blue-500 text-white rounded">
              Compare
            </button>
          )}
          
          {showFavorites && (
            <button className="px-4 py-2 bg-red-500 text-white rounded">
              ♥ Save
            </button>
          )}
          
          {showSocialShare && (
            <button className="px-4 py-2 bg-green-500 text-white rounded">
              Share
            </button>
          )}
        </div>
      </div>

      {/* Institution details */}
      <div className="grid grid-cols-2 gap-6">
        <div>
          <img src={institution.media.banner} alt={institution.name} className="w-full rounded" />
          <p className="mt-4">{institution.description}</p>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="font-bold">Location</h3>
            <p>{institution.location.address}</p>
            <p>{institution.location.city}, {institution.location.state}</p>
          </div>

          <div>
            <h3 className="font-bold">Fees</h3>
            <p>{institution.fees.currency} {institution.fees.min} - {institution.fees.max} / {institution.fees.period}</p>
          </div>

          <div>
            <h3 className="font-bold">Facilities</h3>
            <ul className="list-disc list-inside">
              {institution.facilities.map(f => <li key={f}>{f}</li>)}
            </ul>
          </div>

          {/* Conditional Map */}
          {showMaps && institution.location.coordinates && (
            <div>
              <h3 className="font-bold mb-2">Location Map</h3>
              <div className="w-full h-64 bg-gray-200 rounded flex items-center justify-center">
                <p>Map: {institution.location.coordinates.lat}, {institution.location.coordinates.lng}</p>
              </div>
            </div>
          )}

          {/* Conditional Lead Capture */}
          {showLeadCapture && (
            <div className="border p-4 rounded bg-blue-50">
              <h3 className="font-bold mb-2">Interested? Get More Info</h3>
              <form className="space-y-2">
                <input type="text" placeholder="Name" className="w-full p-2 border rounded" />
                <input type="email" placeholder="Email" className="w-full p-2 border rounded" />
                <input type="tel" placeholder="Phone" className="w-full p-2 border rounded" />
                <button type="submit" className="w-full bg-blue-500 text-white p-2 rounded">
                  Submit
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section (feature-gated) */}
      <div className="mt-8">
        <ReviewsSection institutionId={institutionId} />
      </div>
    </div>
  );
}

// ==================== EXAMPLE 5: Runtime Toggle for Testing ====================

export function FeatureToggleDevTools() {
  const [mockMode, setMockMode] = useState(false);

  const toggleMockMode = () => {
    const newMode = !mockMode;
    setMockMode(newMode);
    
    // Toggle all mock data flags
    setFeatureFlagOverride('USE_MOCK_INSTITUTIONS', newMode);
    setFeatureFlagOverride('USE_MOCK_CATEGORIES', newMode);
    setFeatureFlagOverride('USE_MOCK_CITIES', newMode);
    setFeatureFlagOverride('USE_MOCK_REVIEWS', newMode);
    
    // Reload page to apply changes
    window.location.reload();
  };

  // Only show in development
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white border-2 border-gray-300 rounded-lg p-4 shadow-lg">
      <h3 className="font-bold mb-2">Dev Tools</h3>
      <label className="flex items-center gap-2">
        <input 
          type="checkbox" 
          checked={mockMode}
          onChange={toggleMockMode}
        />
        <span>Mock Data Mode</span>
      </label>
      <p className="text-xs text-gray-500 mt-2">
        {mockMode ? '⚠️ Using mock data' : '✓ Using real API'}
      </p>
    </div>
  );
}

// ==================== EXAMPLE 6: Blog with Fallback ====================

export function BlogListExample() {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      const response = await apiWithFallback.blogs.getCategories();
      if (response.success) {
        setCategories(response.data);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchBlogs = async () => {
      const response = await apiWithFallback.blogs.getAll({
        category: selectedCategory,
        page: 1,
        limit: 10
      });

      if (response.success) {
        setBlogs(response.data.data);
      }
    };

    fetchBlogs();
  }, [selectedCategory]);

  return (
    <div>
      {/* Category Filter */}
      <div className="mb-6">
        <select 
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="">All Categories</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Blog List */}
      <div className="grid gap-6">
        {blogs.map(blog => (
          <article key={blog._id} className="border p-6 rounded">
            <img src={blog.image} alt={blog.title} className="w-full h-48 object-cover rounded mb-4" />
            <div className="flex items-center gap-4 text-sm text-gray-500 mb-2">
              <span>{blog.category}</span>
              <span>•</span>
              <span>{blog.readTime} min read</span>
              <span>•</span>
              <span>{blog.views.toLocaleString()} views</span>
            </div>
            <h2 className="text-2xl font-bold mb-2">{blog.title}</h2>
            <p className="text-gray-600 mb-4">{blog.excerpt}</p>
            <div className="flex items-center gap-2">
              <img src={blog.author.avatar} alt={blog.author.name} className="w-8 h-8 rounded-full" />
              <span className="text-sm">{blog.author.name}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

// ==================== EXAMPLE 7: Error Handling with Fallback ====================

export function RobustDataFetching() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUsingFallback, setIsUsingFallback] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await apiWithFallback.institutions.getAll();
        
        if (response.success) {
          setData(response.data);
          setIsUsingFallback(response.meta?.usedFallback || false);
          setError(null);
        } else {
          setError(response.error?.message || 'Unknown error');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch data');
      }
    };

    fetchData();
  }, []);

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 p-4 rounded">
        <h3 className="font-bold text-red-800">Error</h3>
        <p className="text-red-700">{error}</p>
      </div>
    );
  }

  if (!data) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      {isUsingFallback && (
        <div className="bg-yellow-100 border border-yellow-400 p-3 rounded mb-4">
          <p className="text-yellow-800">
            ℹ️ Currently showing demo data. API connection will be restored shortly.
          </p>
        </div>
      )}
      
      {/* Render data */}
      <div>Data loaded successfully: {data.data.length} items</div>
    </div>
  );
}
