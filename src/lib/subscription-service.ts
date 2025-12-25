// Blink SDK removed - please implement with your own database solution
import { SubscriptionTier, getSubscriptionFeatures, getSubscriptionPrice } from "@/types/monetization";

// Subscription management utilities
import { paymentAPI } from "./api-client";

export interface SubscriptionStatus {
  id?: string;
  institutionId: string;
  plan: SubscriptionTier;
  status: "active" | "past_due" | "canceled" | "unpaid" | "incomplete" | "incomplete_expired";
  billingInterval: "monthly" | "yearly";
  currentPeriodStart: string;
  currentPeriodEnd: string;
  amount: number;
  currency: string;
  autoRenew: boolean;
  features: ReturnType<typeof getSubscriptionFeatures>;
}

export interface SubscriptionRequest {
  id: string;
  institutionId: string;
  userId: string;
  plan: SubscriptionTier;
  billingPeriod: "monthly" | "annual";
  amount: number;
  status: "pending" | "approved" | "rejected";
  paymentReference?: string;
  notes?: string;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Get institution's current subscription
 */
export async function getInstitutionSubscription(institutionId: string): Promise<SubscriptionStatus | null> {
  try {
    const response = await paymentAPI.getSubscription();
    
    if (response.success && response.data) {
      const data = response.data;
      return {
        id: data.id || data._id,
        institutionId: data.institutionId,
        plan: data.plan as SubscriptionTier,
        status: data.status,
        billingInterval: data.billingInterval,
        currentPeriodStart: data.currentPeriodStart,
        currentPeriodEnd: data.currentPeriodEnd,
        amount: data.amount,
        currency: data.currency || 'INR',
        autoRenew: data.metadata?.autoRenewal ?? true,
        features: data.features
      };
    }
    
    return null;
  } catch (error) {
    console.error("Error fetching subscription:", error);
    return null;
  }
}

/**
 * Create a manual subscription request
 */
export async function requestSubscriptionUpgrade(data: {
  plan: string;
  billingPeriod: string;
  amount: number;
  paymentReference?: string;
  notes?: string;
}): Promise<{ success: boolean; message: string; request?: SubscriptionRequest }> {
  try {
    const response = await paymentAPI.requestUpgrade(data);
    
    if (response.success) {
      return {
        success: true,
        message: response.data.message || 'Request submitted successfully',
        request: response.data.request
      };
    }
    
    return {
      success: false,
      message: response.error?.message || 'Failed to submit request'
    };
  } catch (error) {
    console.error("Error requesting upgrade:", error);
    return {
      success: false,
      message: "An unexpected error occurred"
    };
  }
}

/**
 * Get current institution's subscription requests
 */
export async function getMySubscriptionRequests(): Promise<SubscriptionRequest[]> {
  try {
    const response = await paymentAPI.getMyRequests();
    if (response.success && Array.isArray(response.data)) {
      return response.data.map((req: any) => ({
        ...req,
        id: req.id || req._id
      }));
    }
    return [];
  } catch (error) {
    console.error("Error fetching my requests:", error);
    return [];
  }
}

/**
 * Get all subscription requests (Admin)
 */
export async function getAllSubscriptionRequests(): Promise<any[]> {
  try {
    const response = await paymentAPI.getAdminRequests();
    if (response.success && Array.isArray(response.data)) {
      return response.data.map((req: any) => ({
        ...req,
        id: req.id || req._id
      }));
    }
    return [];
  } catch (error) {
    console.error("Error fetching all requests:", error);
    return [];
  }
}

/**
 * Process a subscription request (Admin)
 */
export async function processSubscriptionRequest(requestId: string, status: 'approved' | 'rejected', adminNotes?: string): Promise<boolean> {
  try {
    const response = await paymentAPI.processRequest(requestId, { status, adminNotes });
    return response.success;
  } catch (error) {
    console.error("Error processing request:", error);
    return false;
  }
}

/**
 * Get lead statistics
 * Uses the LeadService to fetch and calculate stats
 */
export async function getLeadStats(institutionId: string): Promise<any> {
  try {
    const { LeadService } = await import('./lead-service');
    const stats = await LeadService.getLeadStats(institutionId, 'month');
    return {
      totalLeads: stats.totalLeads,
      thisMonth: stats.totalLeads, // Already filtered by month
      conversionRate: stats.conversionRate,
    };
  } catch (error) {
    console.error("Error fetching lead stats:", error);
    return {
      totalLeads: 0,
      thisMonth: 0,
      conversionRate: 0,
    };
  }
}