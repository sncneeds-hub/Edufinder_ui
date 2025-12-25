import {
  InstitutionDocument,
  ReviewDocument,
  PaginatedResponse,
  ApiResponse,
  QueryFilters,
  QueryOptions
} from '@/types/api';
import { 
  institutionAPI, 
  reviewAPI, 
  categoryAPI, 
  cityAPI, 
  leadAPI, 
  analyticsAPI,
  institutionAnalyticsAPI,
  courseAPI
} from './api-client';

/**
 * ApiService serves as a bridge between the frontend components 
 * and the backend API implementation. It replaces the legacy Blink SDK implementation.
 */
export class ApiService {
  // Institutions
  static async getInstitutions(
    filters: QueryFilters = {},
    options: QueryOptions = {}
  ): Promise<ApiResponse<PaginatedResponse<InstitutionDocument>>> {
    return institutionAPI.getAll(filters, options);
  }

  static async getInstitutionById(id: string): Promise<ApiResponse<InstitutionDocument>> {
    return institutionAPI.getById(id);
  }

  static async getInstitutionBySlug(slug: string): Promise<ApiResponse<InstitutionDocument>> {
    return institutionAPI.getBySlug(slug);
  }

  static async createInstitution(data: any): Promise<ApiResponse<InstitutionDocument>> {
    return institutionAPI.create(data);
  }

  static async updateInstitution(id: string, updates: any): Promise<ApiResponse<InstitutionDocument>> {
    return institutionAPI.update(id, updates);
  }

  static async deleteInstitution(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
    return institutionAPI.delete(id);
  }

  // Reviews
  static async getReviews(institutionId: string): Promise<ApiResponse<ReviewDocument[]>> {
    return reviewAPI.getByInstitution(institutionId);
  }

  static async createReview(data: any): Promise<ApiResponse<ReviewDocument>> {
    return reviewAPI.create(data);
  }

  // Categories
  static async getCategories(): Promise<ApiResponse<any[]>> {
    return categoryAPI.getAll();
  }

  // Cities
  static async getCities(popularOnly: boolean = false): Promise<ApiResponse<any[]>> {
    return cityAPI.getAll(popularOnly);
  }

  // Leads
  static async getLeads(institutionId?: string, status?: string, page: number = 1, limit: number = 10): Promise<ApiResponse<any>> {
    return leadAPI.getAll(institutionId, status, page, limit);
  }

  static async submitLead(data: any): Promise<ApiResponse<any>> {
    return leadAPI.submit(data);
  }

  // Analytics
  static async getAnalyticsStats(): Promise<ApiResponse<any>> {
    return analyticsAPI.getStats();
  }

  static async getAnalyticsReport(type: 'institution' | 'admin', institutionId?: string): Promise<ApiResponse<any>> {
    return analyticsAPI.getReport(type, institutionId);
  }

  // Institution Specific Analytics
  static async getInstitutionAnalytics(institutionId: string, startDate?: string, endDate?: string): Promise<ApiResponse<any[]>> {
    return institutionAnalyticsAPI.get(institutionId, startDate, endDate);
  }

  static async trackEvent(institutionId: string, event: string, data?: any): Promise<ApiResponse<any>> {
    return institutionAnalyticsAPI.track(institutionId, event, data);
  }

  // Courses
  static async getCourses(filters: any = {}): Promise<ApiResponse<PaginatedResponse<any>>> {
    return courseAPI.getAll(filters);
  }
}
