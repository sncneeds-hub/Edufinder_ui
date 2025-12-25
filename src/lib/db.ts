import { ApiService } from './api-service';
import { reviewAPI } from './api-client';

export interface Institution {
  id: string;
  name: string;
  category: string;
  location: {
    city: string;
    state: string;
    country: string;
    address: string;
  };
  type: string;
  rating: number;
  reviewCount: number;
  logo: string;
  image: string;
  courses: any[];
  fees: {
    min: number;
    max: number;
    currency: string;
    period: string;
  };
  facilities: string[];
  accreditation: string[];
  description: string;
  isFeatured: boolean;
  ranking?: number;
  testRequirements?: any;
  visaInfo?: string;
  phone?: string;
  email?: string;
  website?: string;
  userId?: string;
  status?: 'published' | 'pending' | 'draft' | 'rejected';
  verified?: boolean;
  mode?: "Online" | "Offline" | "Both";
  hasHostel?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Category {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}

export interface PopularCity {
  id: string;
  name: string;
  state: string;
  image: string;
}

export interface Review {
  id: string;
  institutionId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  status: 'published' | 'pending' | 'rejected' | 'approved';
  isVerified?: boolean;
  helpfulVotes?: number;
  rejectionReason?: string;
  createdAt: string;
  updatedAt?: string;
}

export const getInstitutions = async (options: {
  category?: string;
  featured?: boolean;
  city?: string;
  type?: string;
  search?: string;
  limit?: number;
}) => {
  const response = await ApiService.getInstitutions(
    {
      category: options.category === 'all' ? undefined : options.category,
      city: options.city,
      type: options.type,
      isFeatured: options.featured,
      search: options.search
    },
    { limit: options.limit || 50 }
  );

  if (response.success && response.data) {
    return response.data.data;
  }

  // Return empty array on API failure
  console.error('Failed to load institutions:', response.error);
  return [];
};

export const getInstitutionById = async (id: string): Promise<Institution | null> => {
  const response = await ApiService.getInstitutionById(id);
  if (response.success && response.data) {
    return response.data as unknown as Institution;
  }
  return null;
};

export const getCategories = async (): Promise<Category[]> => {
  const response = await ApiService.getCategories();
  if (response.success && response.data) {
    return response.data.map((cat: any) => ({
      id: cat._id || cat.id,
      title: cat.title,
      description: cat.description,
      icon: cat.icon,
      color: cat.color || 'blue',
    }));
  }
  console.error('Failed to load categories:', response.error);
  // Return empty array instead of static mock data
  return [];
};

export const getPopularCities = async (): Promise<PopularCity[]> => {
  const response = await ApiService.getCities(true);
  if (response.success && response.data) {
    return response.data.map((city: any) => ({
      id: city._id || city.id,
      name: city.name,
      state: city.state,
      image: city.image || '/placeholder-city.jpg',
    }));
  }
  console.error('Failed to load popular cities:', response.error);
  // Return empty array instead of static mock data
  return [];
};

export const getReviewsByInstitutionId = async (institutionId: string): Promise<Review[]> => {
  const response = await ApiService.getReviews(institutionId);
  if (response.success && response.data) {
    return response.data as unknown as Review[];
  }
  return [];
};

export const addReview = async (review: any) => {
  const response = await ApiService.createReview(review);
  return response.data;
};

export const updateReview = async (id: string, updates: Partial<Review>) => {
  const response = await reviewAPI.updateStatus(id as any, updates.status as any, updates.rejectionReason);
  return response.data;
};

export const markReviewHelpful = async (id: string) => {
  const response = await reviewAPI.updateStatus(id as any, 'published'); // This is a placeholder, actual helpful vote might need a separate endpoint
  return response.data;
};

export const voteReview = async (id: string, type: 'helpful' | 'unhelpful') => {
  const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/reviews/${id}/vote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type })
  });
  return response.json();
};

export const createInstitution = async (data: any) => {
  const response = await ApiService.createInstitution(data);
  return response.data;
};

export const updateInstitution = async (id: string, data: any) => {
  const response = await ApiService.updateInstitution(id, data);
  return response.data;
};

export const deleteInstitution = async (id: string) => {
  return ApiService.deleteInstitution(id);
};
