// Centralized API client for backend communication
import { 
  InstitutionDocument, 
  ReviewDocument, 
  CategoryDocument, 
  CityDocument,
  QueryFilters,
  QueryOptions,
  PaginatedResponse,
  ApiResponse
} from '@/types/api';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function fetchAPI<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  try {
    const token = localStorage.getItem('authToken');
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...options.headers,
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      timeout: 30000, // 30 second timeout
    });

    // Handle HTTP errors
    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch {
        errorData = { message: response.statusText };
      }

      const errorMessage =
        errorData?.message ||
        errorData?.error ||
        `HTTP ${response.status}: ${response.statusText}`;

      return {
        success: false,
        error: {
          code: 'HTTP_ERROR',
          message: errorMessage,
          statusCode: response.status,
        },
      };
    }

    const result = await response.json();
    
    // Validate response structure
    if (result && typeof result === 'object') {
      return result;
    }

    return {
      success: true,
      data: result,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : String(error);

    // Handle specific error types
    if (message.includes('Failed to fetch')) {
      return {
        success: false,
        error: {
          code: 'NETWORK_ERROR',
          message:
            'Network connection failed. Please check your internet and try again.',
        },
      };
    }

    if (message.includes('timeout')) {
      return {
        success: false,
        error: {
          code: 'TIMEOUT_ERROR',
          message:
            'Request timeout. The server took too long to respond. Please try again.',
        },
      };
    }

    return {
      success: false,
      error: {
        code: 'FETCH_ERROR',
        message:
          'An error occurred while communicating with the server. Please try again.',
      },
    };
  }
}

// ==================== INSTITUTIONS ====================

export const institutionAPI = {
  // Get all institutions with filters
  async getAll(
    filters: QueryFilters = {},
    options: QueryOptions = {}
  ): Promise<ApiResponse<PaginatedResponse<InstitutionDocument>>> {
    const queryParams = new URLSearchParams();
    Object.entries({ ...filters, ...options }).forEach(([key, value]) => {
      if (value !== undefined) queryParams.append(key, String(value));
    });
    return fetchAPI<PaginatedResponse<InstitutionDocument>>(`/institutions?${queryParams.toString()}`);
  },

  // Get institution by ID
  async getById(id: string): Promise<ApiResponse<InstitutionDocument>> {
    return fetchAPI<InstitutionDocument>(`/institutions/${id}`);
  },

  // Get institution by slug
  async getBySlug(slug: string): Promise<ApiResponse<InstitutionDocument>> {
    return fetchAPI<InstitutionDocument>(`/institutions/slug/${slug}`);
  },

  // Create new institution
  async create(data: any): Promise<ApiResponse<InstitutionDocument>> {
    return fetchAPI<InstitutionDocument>('/institutions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Update institution
  async update(id: string, updates: any): Promise<ApiResponse<InstitutionDocument>> {
    return fetchAPI<InstitutionDocument>(`/institutions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  // Delete institution
  async delete(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
    return fetchAPI<{ deleted: boolean }>(`/institutions/${id}`, {
      method: 'DELETE',
    });
  },
  
  // Update stats
  async updateStats(id: string, field: string, increment: number = 1): Promise<ApiResponse<any>> {
    return fetchAPI(`/institutions/${id}/stats`, {
      method: 'PATCH',
      body: JSON.stringify({ field, increment }),
    });
  }
};

// ==================== REVIEWS ====================

export const reviewAPI = {
  // Get reviews for an institution
  async getByInstitution(
    institutionId: string,
    status: string = 'published'
  ): Promise<ApiResponse<ReviewDocument[]>> {
    return fetchAPI<ReviewDocument[]>(`/reviews?institutionId=${institutionId}&status=${status}`);
  },

  // Create review
  async create(data: any): Promise<ApiResponse<ReviewDocument>> {
    return fetchAPI<ReviewDocument>('/reviews', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Update review status
  async updateStatus(
    id: string,
    status: 'published' | 'pending' | 'rejected',
    rejectionReason?: string
  ): Promise<ApiResponse<ReviewDocument>> {
    return fetchAPI<ReviewDocument>(`/reviews/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, rejectionReason }),
    });
  },
};

// ==================== USERS ====================

export const userAPI = {
  async getAll(
    page: number = 1,
    limit: number = 10,
    role?: string
  ): Promise<ApiResponse<PaginatedResponse<any>>> {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (role) params.append('role', role);
    return fetchAPI<PaginatedResponse<any>>(`/users?${params.toString()}`);
  },

  async getMe(): Promise<ApiResponse<any>> {
    return fetchAPI<any>('/users/me');
  },

  async update(id: string, updates: any): Promise<ApiResponse<any>> {
    return fetchAPI<any>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  async delete(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
    return fetchAPI<{ deleted: boolean }>(`/users/${id}`, {
      method: 'DELETE',
    });
  },
};

// ==================== CATEGORIES ====================

export const categoryAPI = {
  async getAll(): Promise<ApiResponse<any[]>> {
    return fetchAPI<any[]>('/categories');
  },

  async create(data: any): Promise<ApiResponse<any>> {
    return fetchAPI<any>('/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async delete(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
    return fetchAPI<{ deleted: boolean }>(`/categories/${id}`, {
      method: 'DELETE',
    });
  },
};

// ==================== CITIES ====================

export const cityAPI = {
  async getAll(popularOnly: boolean = false): Promise<ApiResponse<any[]>> {
    return fetchAPI<any[]>(`/cities?popularOnly=${popularOnly}`);
  },

  async create(data: any): Promise<ApiResponse<any>> {
    return fetchAPI<any>('/cities', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async delete(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
    return fetchAPI<{ deleted: boolean }>(`/cities/${id}`, {
      method: 'DELETE',
    });
  },
};

// ==================== BLOGS ====================

export const blogAPI = {
  async getAll(filters: any = {}): Promise<ApiResponse<PaginatedResponse<any>>> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) params.append(key, String(value));
    });
    return fetchAPI<PaginatedResponse<any>>(`/blogs?${params.toString()}`);
  },

  async getBySlug(slug: string): Promise<ApiResponse<any>> {
    return fetchAPI<any>(`/blogs/slug/${slug}`);
  },

  async getCategories(): Promise<ApiResponse<string[]>> {
    return fetchAPI<string[]>('/blogs/categories');
  },

  async create(data: any): Promise<ApiResponse<any>> {
    return fetchAPI<any>('/blogs', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async update(id: string, data: any): Promise<ApiResponse<any>> {
    return fetchAPI<any>(`/blogs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async delete(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
    return fetchAPI<{ deleted: boolean }>(`/blogs/${id}`, {
      method: 'DELETE',
    });
  },
};

// ==================== FAQS ====================

export const faqAPI = {
  async getAll(filters: any = {}): Promise<ApiResponse<any[]>> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) params.append(key, String(value));
    });
    return fetchAPI<any[]>(`/faqs?${params.toString()}`);
  },

  async getCategories(): Promise<ApiResponse<string[]>> {
    return fetchAPI<string[]>('/faqs/categories');
  },

  async create(data: any): Promise<ApiResponse<any>> {
    return fetchAPI<any>('/faqs', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async update(id: string, data: any): Promise<ApiResponse<any>> {
    return fetchAPI<any>(`/faqs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async vote(id: string, type: 'helpful' | 'not_helpful'): Promise<ApiResponse<any>> {
    return fetchAPI<any>(`/faqs/${id}/vote`, {
      method: 'PATCH',
      body: JSON.stringify({ type }),
    });
  },

  async delete(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
    return fetchAPI<{ deleted: boolean }>(`/faqs/${id}`, {
      method: 'DELETE',
    });
  },
};

// ==================== CONTACTS ====================

export const contactAPI = {
  async submit(data: any): Promise<ApiResponse<any>> {
    return fetchAPI<any>('/contacts', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getAll(filters: any = {}): Promise<ApiResponse<PaginatedResponse<any>>> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) params.append(key, String(value));
    });
    return fetchAPI<PaginatedResponse<any>>(`/contacts?${params.toString()}`);
  },

  async updateStatus(id: string, status: string, note?: string): Promise<ApiResponse<any>> {
    return fetchAPI<any>(`/contacts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, note }),
    });
  },
};

// ==================== ANALYTICS ====================

export const analyticsAPI = {
  async logEvent(data: any): Promise<ApiResponse<any>> {
    return fetchAPI<any>('/analytics/log', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getStats(): Promise<ApiResponse<any>> {
    return fetchAPI<any>('/analytics/stats');
  },

  async getInstitutionsByCategory(): Promise<ApiResponse<any[]>> {
    return fetchAPI<any[]>('/analytics/categories');
  },

  async getInstitutionsByCity(limit: number = 5): Promise<ApiResponse<any[]>> {
    return fetchAPI<any[]>(`/analytics/cities?limit=${limit}`);
  },

  async getReport(type: 'institution' | 'admin', institutionId?: string): Promise<ApiResponse<any>> {
    return fetchAPI<any>('/analytics/report', {
      method: 'POST',
      body: JSON.stringify({ type, institutionId }),
    });
  }
};

// ==================== INSTITUTION ANALYTICS ====================

export const institutionAnalyticsAPI = {
  // Get analytics for an institution
  async get(institutionId: string, startDate?: string, endDate?: string): Promise<ApiResponse<any[]>> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    return fetchAPI<any[]>(`/institution-analytics/${institutionId}?${params.toString()}`);
  },

  // Track an event
  async track(institutionId: string, event: string, data: { source?: string; courseName?: string } = {}): Promise<ApiResponse<any>> {
    return fetchAPI<any>(`/institution-analytics/${institutionId}/track`, {
      method: 'POST',
      body: JSON.stringify({ event, ...data }),
    });
  }
};

// ==================== COURSES ====================

export const courseAPI = {
  async getAll(filters: any = {}): Promise<ApiResponse<PaginatedResponse<any>>> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) params.append(key, String(value));
    });
    return fetchAPI<PaginatedResponse<any>>(`/courses?${params.toString()}`);
  },

  async getById(id: string): Promise<ApiResponse<any>> {
    return fetchAPI<any>(`/courses/${id}`);
  },

  async create(data: any): Promise<ApiResponse<any>> {
    return fetchAPI<any>('/courses', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async update(id: string, updates: any): Promise<ApiResponse<any>> {
    return fetchAPI<any>(`/courses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  async delete(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
    return fetchAPI<{ deleted: boolean }>(`/courses/${id}`, {
      method: 'DELETE',
    });
  },
};

// ==================== LEADS ====================

export const leadAPI = {
  async getAll(
    institutionId?: string,
    status?: string,
    page: number = 1,
    limit: number = 10
  ): Promise<ApiResponse<PaginatedResponse<any>>> {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (institutionId) params.append('institutionId', institutionId);
    if (status) params.append('status', status);
    return fetchAPI<PaginatedResponse<any>>(`/leads?${params.toString()}`);
  },
  
  async submit(data: any): Promise<ApiResponse<any>> {
    return fetchAPI<any>('/leads', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  
  async update(id: string, updates: any): Promise<ApiResponse<any>> {
    return fetchAPI<any>(`/leads/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }
};

// ==================== EMAILS ====================

export const emailAPI = {
  async send(data: any): Promise<ApiResponse<any>> {
    return fetchAPI<any>('/emails/send', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getLogs(userId?: string): Promise<ApiResponse<any[]>> {
    const endpoint = userId ? `/emails/logs?userId=${userId}` : '/emails/logs';
    return fetchAPI<any[]>(endpoint);
  },

  async getPreferences(userId: string): Promise<ApiResponse<any>> {
    return fetchAPI<any>(`/emails/preferences/${userId}`);
  },

  async updatePreferences(userId: string, preferences: any): Promise<ApiResponse<any>> {
    return fetchAPI<any>(`/emails/preferences/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(preferences),
    });
  },
};

// ==================== AUTH ====================

export const authAPI = {
  async login(email: string, password: string): Promise<ApiResponse<any>> {
    const response = await fetchAPI<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (response.success && response.data.token) {
      setAuthToken(response.data.token);
    }
    return response;
  },

  async register(email: string, password: string, name: string, role: string = 'user'): Promise<ApiResponse<any>> {
    const response = await fetchAPI<any>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, role }),
    });
    if (response.success && response.data.token) {
      setAuthToken(response.data.token);
    }
    return response;
  },

  async logout(): Promise<void> {
    setAuthToken(null);
  },

  async forgotPassword(email: string): Promise<ApiResponse<any>> {
    return fetchAPI<any>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async googleAuth(credential: string): Promise<ApiResponse<any>> {
    const response = await fetchAPI<any>('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ credential }),
    });
    if (response.success && response.data.token) {
      setAuthToken(response.data.token);
    }
    return response;
  }
};

// ==================== PAYMENTS & SUBSCRIPTIONS ====================

export const paymentAPI = {
  // Get current subscription
  async getSubscription(): Promise<ApiResponse<any>> {
    return fetchAPI<any>('/payments/subscription');
  },

  // Create manual subscription request
  async requestUpgrade(data: {
    plan: string;
    billingPeriod: string;
    amount: number;
    paymentReference?: string;
    notes?: string;
  }): Promise<ApiResponse<any>> {
    return fetchAPI<any>('/payments/request', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Get current institution's requests
  async getMyRequests(): Promise<ApiResponse<any[]>> {
    return fetchAPI<any[]>('/payments/requests/my');
  },

  // Get all requests (Admin only)
  async getAdminRequests(): Promise<ApiResponse<any[]>> {
    return fetchAPI<any[]>('/payments/admin/requests');
  },

  // Process request (Admin only)
  async processRequest(requestId: string, data: {
    status: 'approved' | 'rejected';
    adminNotes?: string;
  }): Promise<ApiResponse<any>> {
    return fetchAPI<any>(`/payments/admin/requests/${requestId}/process`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Get invoices
  async getInvoices(): Promise<ApiResponse<{ invoices: any[] }>> {
    return fetchAPI<{ invoices: any[] }>('/payments/invoices');
  },

  // Cancel subscription
  async cancelSubscription(instant: boolean = false): Promise<ApiResponse<any>> {
    return fetchAPI<any>(instant ? '/payments/instant-cancel' : '/payments/cancel', {
      method: 'POST',
    });
  }
};

export const setAuthToken = (token: string | null) => {
  if (token) localStorage.setItem('authToken', token);
  else localStorage.removeItem('authToken');
};

export const getAuthToken = () => localStorage.getItem('authToken');