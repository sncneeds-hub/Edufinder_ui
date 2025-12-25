// API Usage Examples - demonstrates MongoDB-aligned API layer

import { useEffect, useState } from 'react';
import { ApiService } from '@/lib/api-service';
import { mongoAdapter } from '@/lib/api-adapter';
import type { InstitutionDocument } from '@/types/api';

/**
 * Example 1: Basic Institution Query
 */
export function BasicQueryExample() {
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const response = await ApiService.getInstitutions(
        { category: 'University', isFeatured: true },
        { limit: 10, sortBy: 'rating', sortOrder: 'desc' }
      );

      if (response.success && response.data) {
        // Convert to legacy format for existing components
        const converted = mongoAdapter.institutions(response.data.data);
        setInstitutions(converted);
      }
      setLoading(false);
    }

    fetchData();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h2>Featured Universities</h2>
      {institutions.map(inst => (
        <div key={inst.id}>
          <h3>{inst.name}</h3>
          <p>Rating: {inst.rating} ⭐ ({inst.reviewCount} reviews)</p>
          <p>Location: {inst.location.city}, {inst.location.state}</p>
        </div>
      ))}
    </div>
  );
}

/**
 * Example 2: Advanced Filtering with Pagination
 */
export function AdvancedFilterExample() {
  const [results, setResults] = useState<InstitutionDocument[]>([]);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<any>(null);

  const fetchInstitutions = async (pageNum: number) => {
    const response = await ApiService.getInstitutions(
      {
        category: 'College',
        city: 'Bangalore',
        minRating: 4.0,
        minFees: 50000,
        maxFees: 200000,
        hasHostel: true
      },
      {
        page: pageNum,
        limit: 20,
        sortBy: 'rating',
        sortOrder: 'desc'
      }
    );

    if (response.success && response.data) {
      setResults(response.data.data);
      setMeta(response.data.meta);
    }
  };

  useEffect(() => {
    fetchInstitutions(page);
  }, [page]);

  return (
    <div>
      <h2>Colleges in Bangalore (₹50K-₹200K, with Hostel)</h2>
      <div>
        {results.map(inst => (
          <div key={inst._id}>
            <h3>{inst.name}</h3>
            <p>Fees: ₹{inst.fees.min} - ₹{inst.fees.max} / {inst.fees.period}</p>
            <p>Hostel: {inst.metadata.hasHostel ? 'Available' : 'Not available'}</p>
          </div>
        ))}
      </div>

      {meta && (
        <div className="pagination">
          <button 
            disabled={page === 1} 
            onClick={() => setPage(p => p - 1)}
          >
            Previous
          </button>
          <span>Page {meta.page} of {meta.totalPages}</span>
          <button 
            disabled={!meta.hasMore} 
            onClick={() => setPage(p => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Example 3: Search with Multiple Criteria
 */
export function SearchExample() {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    minRating: 0,
    type: ''
  });
  const [results, setResults] = useState<InstitutionDocument[]>([]);

  const handleSearch = async () => {
    const response = await ApiService.getInstitutions(
      {
        search: query,
        category: filters.category || undefined,
        minRating: filters.minRating || undefined,
        type: filters.type || undefined
      },
      {
        limit: 50,
        sortBy: 'rating',
        sortOrder: 'desc'
      }
    );

    if (response.success && response.data) {
      setResults(response.data.data);
    }
  };

  return (
    <div>
      <h2>Advanced Search</h2>
      <input
        type="text"
        placeholder="Search institutions..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      
      <select 
        value={filters.category} 
        onChange={(e) => setFilters({...filters, category: e.target.value})}
      >
        <option value="">All Categories</option>
        <option value="School">Schools</option>
        <option value="College">Colleges</option>
        <option value="University">Universities</option>
      </select>

      <select 
        value={filters.type} 
        onChange={(e) => setFilters({...filters, type: e.target.value})}
      >
        <option value="">All Types</option>
        <option value="Public">Public</option>
        <option value="Private">Private</option>
      </select>

      <button onClick={handleSearch}>Search</button>

      <div>Found {results.length} results</div>
      {results.map(inst => (
        <div key={inst._id}>
          <h3>{inst.name}</h3>
          <p>{inst.description}</p>
        </div>
      ))}
    </div>
  );
}

/**
 * Example 4: Analytics Dashboard
 */
export function AnalyticsExample() {
  const [categoryStats, setCategoryStats] = useState<Array<{category: string; count: number}>>([]);
  const [cityStats, setCityStats] = useState<Array<{city: string; count: number}>>([]);

  useEffect(() => {
    async function fetchStats() {
      const catResponse = await ApiService.getStatsByCategory();
      const cityResponse = await ApiService.getStatsByCity(10);

      if (catResponse.success && catResponse.data) {
        setCategoryStats(catResponse.data);
      }

      if (cityResponse.success && cityResponse.data) {
        setCityStats(cityResponse.data);
      }
    }

    fetchStats();
  }, []);

  return (
    <div>
      <h2>Platform Analytics</h2>
      
      <div>
        <h3>Institutions by Category</h3>
        {categoryStats.map(stat => (
          <div key={stat.category}>
            {stat.category}: {stat.count} institutions
          </div>
        ))}
      </div>

      <div>
        <h3>Top 10 Cities</h3>
        {cityStats.map((stat, i) => (
          <div key={stat.city}>
            #{i + 1} {stat.city}: {stat.count} institutions
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Example 5: Single Institution Details
 */
export function InstitutionDetailsExample({ institutionId }: { institutionId: string }) {
  const [institution, setInstitution] = useState<InstitutionDocument | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDetails() {
      // Fetch institution
      const instResponse = await ApiService.getInstitutionById(institutionId);
      if (instResponse.success && instResponse.data) {
        setInstitution(instResponse.data);
      }

      // Fetch reviews
      const reviewResponse = await ApiService.getReviews(institutionId);
      if (reviewResponse.success && reviewResponse.data) {
        setReviews(reviewResponse.data);
      }

      setLoading(false);
    }

    fetchDetails();
  }, [institutionId]);

  if (loading) return <div>Loading...</div>;
  if (!institution) return <div>Institution not found</div>;

  return (
    <div>
      <img src={institution.media.banner} alt={institution.name} />
      <h1>{institution.name}</h1>
      
      <div>
        <strong>Category:</strong> {institution.category}
        {institution.isFeatured && <span> ⭐ Featured</span>}
        {institution.isVerified && <span> ✓ Verified</span>}
      </div>

      <div>
        <strong>Location:</strong> {institution.location.address}, {institution.location.city}, {institution.location.state}
      </div>

      <div>
        <strong>Rating:</strong> {institution.rating} / 5.0 ({institution.reviewCount} reviews)
      </div>

      <div>
        <strong>Fees:</strong> {institution.fees.currency} {institution.fees.min.toLocaleString()} - {institution.fees.max.toLocaleString()} / {institution.fees.period}
      </div>

      <div>
        <strong>Courses:</strong>
        <ul>
          {institution.courses.map((course, i) => (
            <li key={i}>
              {course.name} 
              {course.duration && ` (${course.duration})`}
              {course.stream && ` - ${course.stream}`}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <strong>Facilities:</strong> {institution.facilities.join(', ')}
      </div>

      <div>
        <strong>Accreditation:</strong> {institution.accreditation.join(', ')}
      </div>

      <div>
        <strong>Contact:</strong>
        <ul>
          {institution.contact.phone && <li>Phone: {institution.contact.phone}</li>}
          {institution.contact.email && <li>Email: {institution.contact.email}</li>}
          {institution.contact.website && <li>Website: <a href={institution.contact.website}>{institution.contact.website}</a></li>}
        </ul>
      </div>

      <div>
        <h2>Reviews ({reviews.length})</h2>
        {reviews.map(review => (
          <div key={review._id}>
            <strong>{review.userName}</strong> - {review.rating} ⭐
            {review.verified && <span> ✓ Verified</span>}
            <p>{review.comment}</p>
            <small>{new Date(review.createdAt).toLocaleDateString()}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Example 6: Create/Update Operations
 */
export function AdminOperationsExample() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleCreateInstitution = async () => {
    setLoading(true);
    
    const response = await ApiService.createInstitution({
      name: 'New Test University',
      slug: 'new-test-university',
      category: 'University',
      location: {
        city: 'Delhi',
        state: 'Delhi',
        country: 'India',
        address: '123 Test Road'
      },
      type: 'Private',
      rating: 4.5,
      reviewCount: 0,
      media: {
        logo: 'https://via.placeholder.com/200',
        banner: 'https://via.placeholder.com/1200x400',
        gallery: []
      },
      courses: [
        { name: 'B.Tech Computer Science', duration: '4 Years' }
      ],
      fees: {
        min: 100000,
        max: 150000,
        currency: 'INR',
        period: 'Yearly'
      },
      facilities: ['Library', 'Hostel', 'Labs'],
      accreditation: ['UGC Approved'],
      description: 'A test university for demonstration purposes.',
      isFeatured: false,
      isVerified: false,
      status: 'draft',
      contact: {
        email: 'test@example.com'
      },
      admissions: {
        process: 'Online application',
        requirements: ['10+2', 'Entrance exam']
      },
      metadata: {
        mode: 'Offline',
        hasHostel: true,
        establishedYear: 2020
      },
      stats: {
        views: 0,
        leads: 0,
        comparisons: 0,
        favorites: 0
      }
    });

    if (response.success && response.data) {
      setMessage(`Created institution with ID: ${response.data._id}`);
    } else {
      setMessage(`Error: ${response.error?.message}`);
    }
    
    setLoading(false);
  };

  const handleUpdateInstitution = async (id: string) => {
    setLoading(true);
    
    const response = await ApiService.updateInstitution(id, {
      rating: 4.8,
      reviewCount: 150,
      isFeatured: true
    });

    if (response.success && response.data) {
      setMessage(`Updated institution: ${response.data.name}`);
    } else {
      setMessage(`Error: ${response.error?.message}`);
    }
    
    setLoading(false);
  };

  return (
    <div>
      <h2>Admin Operations</h2>
      <button onClick={handleCreateInstitution} disabled={loading}>
        Create Test Institution
      </button>
      <button onClick={() => handleUpdateInstitution('inst_0001')} disabled={loading}>
        Update Institution
      </button>
      {message && <p>{message}</p>}
    </div>
  );
}
