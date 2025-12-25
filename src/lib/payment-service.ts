import { apiClient } from './api-service';

export interface SubscriptionResponse {
  _id: string;
  institutionId: string;
  plan: 'free' | 'starter' | 'professional' | 'enterprise';
  status: string;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  features: {
    maxLeads: number;
    maxListings: number;
    hasFeaturedListing: boolean;
    hasAnalytics: boolean;
    supportTier: string;
  };
}

export interface CheckoutResponse {
  sessionId: string;
  url: string;
}

export interface Invoice {
  id: string;
  number: string;
  amount: number;
  currency: string;
  status: string;
  paidAt: string;
  invoiceUrl: string;
  pdfUrl: string;
}

export const paymentService = {
  // Get current subscription
  async getSubscription(): Promise<SubscriptionResponse> {
    const response = await apiClient.get('/payments/subscription');
    return response.data;
  },

  // Create checkout session
  async createCheckout(planType: 'free' | 'starter' | 'professional' | 'enterprise'): Promise<CheckoutResponse> {
    const response = await apiClient.post('/payments/checkout', { planType });
    return response.data;
  },

  // Verify checkout session
  async verifyCheckoutSession(sessionId: string) {
    const response = await apiClient.get(`/payments/checkout-session/${sessionId}`);
    return response.data;
  },

  // Cancel subscription (at end of period)
  async cancelSubscription() {
    const response = await apiClient.post('/payments/cancel');
    return response.data;
  },

  // Instantly cancel subscription
  async instantCancelSubscription() {
    const response = await apiClient.post('/payments/instant-cancel');
    return response.data;
  },

  // Get invoices
  async getInvoices() {
    const response = await apiClient.get('/payments/invoices');
    return response.data.invoices as Invoice[];
  },

  // Get billing portal URL
  async getBillingPortalUrl() {
    const response = await apiClient.get('/payments/billing-portal');
    return response.data.portalUrl as string;
  },

  // Open Checkout in new tab
  openCheckout(url: string) {
    window.open(url, '_blank', 'width=500,height=600');
  }
};

export default paymentService;
