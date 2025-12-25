// Wrapper to use new MongoDB-aligned API with existing interface
import { ApiService } from './api-service';
import { mongoAdapter, mongoToInstitution, mongoToReview, mongoToCategory, mongoToCity } from './api-adapter';
import { Institution, Category, PopularCity, Review } from './db';

/**
 * Drop-in replacement for existing database functions
 * Uses MongoDB-aligned API under the hood
 */

export const getInstitutions = async (options: {
  category?: string;
  featured?: boolean;
  city?: string;
  type?: string;
  search?: string;
  limit?: number;
  page?: number;
  minRating?: number;
  minFees?: number;
  maxFees?: number;
  hasHostel?: boolean;
  mode?: string;
}): Promise<Institution[]> => {
  const response = await ApiService.getInstitutions(
    {
      category: options.category,
      city: options.city,
      type: options.type,
      isFeatured: options.featured,
      search: options.search,
      minRating: options.minRating,
      minFees: options.minFees,
      maxFees: options.maxFees,
      hasHostel: options.hasHostel,
      mode: options.mode
    },
    {
      page: options.page || 1,
      limit: options.limit || 50,
      sortBy: 'rating',
      sortOrder: 'desc'
    }
  );

  if (response.success && response.data) {
    return mongoAdapter.institutions(response.data.data);
  }

  console.error('Failed to fetch institutions:', response.error);
  return [];
};

export const getInstitutionById = async (id: string): Promise<Institution | null> => {
  const response = await ApiService.getInstitutionById(id);
  
  if (response.success && response.data) {
    return mongoToInstitution(response.data);
  }

  return null;
};

export const getCategories = async (): Promise<Category[]> => {
  const response = await ApiService.getCategories();
  
  if (response.success && response.data) {
    return mongoAdapter.categories(response.data);
  }

  return [];
};

export const getPopularCities = async (): Promise<PopularCity[]> => {
  const response = await ApiService.getCities(true);
  
  if (response.success && response.data) {
    return mongoAdapter.cities(response.data);
  }

  return [];
};

export const getReviewsByInstitutionId = async (institutionId: string): Promise<Review[]> => {
  const response = await ApiService.getReviews(institutionId);
  
  if (response.success && response.data) {
    return mongoAdapter.reviews(response.data);
  }

  return [];
};

export const addReview = async (review: Omit<Review, 'id' | 'createdAt'>): Promise<Review | null> => {
  const response = await ApiService.createReview({
    institutionId: review.institutionId,
    userId: review.userId,
    userName: review.userName,
    rating: review.rating,
    comment: review.comment,
    helpful: 0,
    verified: false,
    status: review.status
  });

  if (response.success && response.data) {
    return mongoToReview(response.data);
  }

  return null;
};

// Export as default with all functions
export default {
  getInstitutions,
  getInstitutionById,
  getCategories,
  getPopularCities,
  getReviewsByInstitutionId,
  addReview
};
