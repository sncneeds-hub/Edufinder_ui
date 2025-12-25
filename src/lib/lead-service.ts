/**
 * Lead Management Service
 * Handles all lead-related operations for institutions
 * 
 * NOTE: Blink SDK has been removed. Please implement database operations
 * using your own database solution.
 */

import { Lead, LeadStats } from '@/types/monetization';
import { toast } from 'sonner';
import { emailService } from './email-service';

export class LeadService {
  /**
   * Create a new lead
   */
  static async createLead(data: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>): Promise<Lead> {
    try {
      const { leadAPI } = await import('./api-client');
      const response = await leadAPI.create({
        institutionId: data.institutionId,
        name: data.studentName,
        email: data.studentEmail,
        phone: data.studentPhone,
        interestedIn: data.courseInterest,
        message: data.message,
        source: data.source
      });
      
      if (!response.success || !response.data) {
        throw new Error(response.error?.message || 'Failed to create lead');
      }
      
      // Map API response to Lead type
      const lead = {
        id: response.data._id,
        institutionId: data.institutionId,
        studentName: data.studentName,
        studentEmail: data.studentEmail,
        studentPhone: data.studentPhone,
        courseInterest: data.courseInterest,
        message: data.message || '',
        source: data.source || 'direct',
        verified: false,
        status: response.data.status === 'new' ? 'pending' : response.data.status,
        score: response.data.score,
        metadata: data.metadata,
        createdAt: new Date(response.data.createdAt).toISOString(),
        updatedAt: new Date(response.data.updatedAt).toISOString()
      };
      
      // Send lead notification email (async, non-blocking)
      this.sendLeadNotification(lead).catch(err => {
        console.error('Failed to send lead notification:', err);
      });
      
      return lead;
    } catch (error) {
      console.error('Error creating lead:', error);
      throw error;
    }
  }
  
  /**
   * Send lead received email notification
   */
  private static async sendLeadNotification(lead: Lead): Promise<void> {
    try {
      // Get institution details (you may need to fetch this from your DB)
      const institutionName = 'Institution'; // Replace with actual lookup
      const institutionEmail = 'institution@example.com'; // Replace with actual lookup
      
      await emailService.sendEmail({
        to: institutionEmail,
        templateType: 'leadReceived',
        data: {
          institutionName,
          studentName: lead.studentName,
          email: lead.studentEmail,
          phone: lead.studentPhone,
          courseInterested: lead.courseInterest,
          message: lead.message,
          createdAt: lead.createdAt,
          dashboardUrl: `${window.location.origin}/institution-admin/leads`
        },
        userId: lead.institutionId
      });
    } catch (error) {
      console.error('Error sending lead notification:', error);
    }
  }

  /**
   * Get leads for an institution
   */
  static async getInstitutionLeads(
    institutionId: string,
    filters?: {
      status?: Lead['status'];
      limit?: number;
      offset?: number;
      sortBy?: 'createdAt' | 'score';
      sortOrder?: 'asc' | 'desc';
    }
  ): Promise<Lead[]> {
    try {
      const { leadAPI } = await import('./api-client');
      const page = filters?.offset ? Math.floor(filters.offset / (filters.limit || 20)) + 1 : 1;
      const response = await leadAPI.getAll(
        institutionId,
        filters?.status,
        page,
        filters?.limit
      );
      
      if (!response.success || !response.data) {
        throw new Error(response.error?.message || 'Failed to fetch leads');
      }
      
      // Map API response to Lead type
      return response.data.data.map(lead => ({
        id: lead._id,
        institutionId: lead.institutionId,
        studentName: lead.name,
        studentEmail: lead.email,
        studentPhone: lead.phone,
        courseInterest: lead.interestedIn,
        message: lead.message || '',
        source: lead.source || 'direct',
        verified: false,
        status: lead.status === 'new' ? 'pending' : lead.status,
        claimedBy: lead.assignedTo,
        score: lead.score,
        createdAt: new Date(lead.createdAt).toISOString(),
        updatedAt: new Date(lead.updatedAt).toISOString()
      }));
    } catch (error) {
      console.error('Error fetching leads:', error);
      throw error;
    }
  }

  /**
   * Get lead by ID
   */
  static async getLead(leadId: string): Promise<Lead | null> {
    try {
      const { leadAPI } = await import('./api-client');
      const response = await leadAPI.getById(leadId);
      
      if (!response.success || !response.data) {
        return null;
      }
      
      const lead = response.data;
      return {
        id: lead._id,
        institutionId: lead.institutionId,
        studentName: lead.name,
        studentEmail: lead.email,
        studentPhone: lead.phone,
        courseInterest: lead.interestedIn,
        message: lead.message || '',
        source: lead.source || 'direct',
        verified: false,
        status: lead.status === 'new' ? 'pending' : lead.status,
        claimedBy: lead.assignedTo,
        score: lead.score,
        createdAt: new Date(lead.createdAt).toISOString(),
        updatedAt: new Date(lead.updatedAt).toISOString()
      };
    } catch (error) {
      console.error('Error fetching lead:', error);
      return null;
    }
  }

  /**
   * Update lead status
   */
  static async updateLeadStatus(
    leadId: string,
    status: Lead['status'],
    claimedBy?: string
  ): Promise<Lead> {
    try {
      const { leadAPI } = await import('./api-client');
      const response = await leadAPI.update(leadId, {
        status,
        assignedTo: claimedBy
      });
      
      if (!response.success || !response.data) {
        throw new Error(response.error?.message || 'Failed to update lead status');
      }
      
      const lead = response.data;
      return {
        id: lead._id,
        institutionId: lead.institutionId,
        studentName: lead.name,
        studentEmail: lead.email,
        studentPhone: lead.phone,
        courseInterest: lead.interestedIn,
        message: lead.message || '',
        source: lead.source || 'direct',
        verified: false,
        status: lead.status === 'new' ? 'pending' : lead.status,
        claimedBy: lead.assignedTo,
        score: lead.score,
        createdAt: new Date(lead.createdAt).toISOString(),
        updatedAt: new Date(lead.updatedAt).toISOString()
      };
    } catch (error) {
      console.error('Error updating lead status:', error);
      throw error;
    }
  }

  /**
   * Claim a lead
   */
  static async claimLead(leadId: string, userId: string): Promise<Lead> {
    const lead = await this.updateLeadStatus(leadId, 'claimed', userId);
    
    // Send lead claimed notification (async, non-blocking)
    this.sendLeadClaimedNotification(lead, userId).catch(err => {
      console.error('Failed to send lead claimed notification:', err);
    });
    
    return lead;
  }
  
  /**
   * Send lead claimed email notification
   */
  private static async sendLeadClaimedNotification(lead: Lead, claimedByUserId: string): Promise<void> {
    try {
      const claimedByName = 'Team Member'; // Replace with actual user lookup
      const institutionEmail = 'institution@example.com'; // Replace with actual lookup
      
      await emailService.sendEmail({
        to: institutionEmail,
        templateType: 'leadClaimed',
        data: {
          studentName: lead.studentName,
          leadId: lead.id,
          claimedBy: claimedByName,
          claimedAt: new Date().toISOString()
        },
        userId: lead.institutionId
      });
    } catch (error) {
      console.error('Error sending lead claimed notification:', error);
    }
  }

  /**
   * Update lead score
   */
  static async updateLeadScore(leadId: string, score: number): Promise<Lead> {
    try {
      const { leadAPI } = await import('./api-client');
      const response = await leadAPI.update(leadId, { score });
      
      if (!response.success || !response.data) {
        throw new Error(response.error?.message || 'Failed to update lead score');
      }
      
      const lead = response.data;
      return {
        id: lead._id,
        institutionId: lead.institutionId,
        studentName: lead.name,
        studentEmail: lead.email,
        studentPhone: lead.phone,
        courseInterest: lead.interestedIn,
        message: lead.message || '',
        source: lead.source || 'direct',
        verified: false,
        status: lead.status === 'new' ? 'pending' : lead.status,
        claimedBy: lead.assignedTo,
        score: lead.score,
        createdAt: new Date(lead.createdAt).toISOString(),
        updatedAt: new Date(lead.updatedAt).toISOString()
      };
    } catch (error) {
      console.error('Error updating lead score:', error);
      throw error;
    }
  }

  /**
   * Get lead statistics for an institution
   */
  static async getLeadStats(
    institutionId: string,
    period: 'today' | 'week' | 'month' | 'year' = 'month'
  ): Promise<LeadStats> {
    try {
      const leads = await this.getInstitutionLeads(institutionId, { limit: 1000 });
      
      // Filter by period
      const now = new Date();
      const startDate = this.getPeriodStartDate(now, period);
      const periodLeads = leads.filter(lead => new Date(lead.createdAt) >= startDate);

      // Calculate stats
      const claimedLeads = periodLeads.filter(l => l.status === 'claimed').length;
      const contactedLeads = periodLeads.filter(l => l.status === 'contacted').length;
      const convertedLeads = periodLeads.filter(l => l.status === 'converted').length;
      const conversionRate = periodLeads.length > 0 ? Math.round((convertedLeads / periodLeads.length) * 100) : 0;

      // Get top sources
      const sourceCounts: Record<string, number> = {};
      periodLeads.forEach(lead => {
        sourceCounts[lead.source] = (sourceCounts[lead.source] || 0) + 1;
      });

      const topSources = Object.entries(sourceCounts)
        .map(([source, count]) => ({ source, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      // Get top courses
      const courseCounts: Record<string, number> = {};
      periodLeads.forEach(lead => {
        courseCounts[lead.courseInterest] = (courseCounts[lead.courseInterest] || 0) + 1;
      });

      const topCourses = Object.entries(courseCounts)
        .map(([course, count]) => ({ course, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      return {
        institutionId,
        period,
        totalLeads: periodLeads.length,
        claimedLeads,
        convertedLeads,
        averageScore: periodLeads.length > 0
          ? Math.round(
              periodLeads.reduce((sum, l) => sum + (l.score || 0), 0) / periodLeads.length
            )
          : 0,
        conversionRate,
        topSources,
        topCourses,
      };
    } catch (error) {
      console.error('Error calculating lead stats:', error);
      throw error;
    }
  }

  /**
   * Export leads as CSV
   */
  static async exportLeadsToCSV(institutionId: string): Promise<string> {
    try {
      const leads = await this.getInstitutionLeads(institutionId, { limit: 1000 });
      
      const headers = [
        'ID',
        'Name',
        'Email',
        'Phone',
        'Course',
        'Status',
        'Source',
        'Score',
        'Verified',
        'Date',
      ];

      const rows = leads.map(lead => [
        lead.id,
        lead.studentName,
        lead.studentEmail,
        lead.studentPhone,
        lead.courseInterest,
        lead.status,
        lead.source,
        lead.score || '0',
        lead.verified ? 'Yes' : 'No',
        new Date(lead.createdAt).toLocaleDateString('en-IN'),
      ]);

      const csv = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
      ].join('\n');

      return csv;
    } catch (error) {
      console.error('Error exporting leads:', error);
      throw error;
    }
  }

  /**
   * Delete a lead
   */
  static async deleteLead(leadId: string): Promise<boolean> {
    try {
      const { leadAPI } = await import('./api-client');
      const response = await leadAPI.delete(leadId);
      
      if (!response.success) {
        return false;
      }
      
      return response.data?.deleted || false;
    } catch (error) {
      console.error('Error deleting lead:', error);
      return false;
    }
  }

  /**
   * Format lead from database
   */
  private static formatLead(lead: any): Lead {
    return {
      id: lead.id,
      institutionId: lead.institutionId,
      studentName: lead.studentName,
      studentEmail: lead.studentEmail,
      studentPhone: lead.studentPhone,
      courseInterest: lead.courseInterest,
      message: lead.message || '',
      source: lead.source || 'direct',
      verified: lead.verified === '1' || lead.verified === true,
      status: lead.status as Lead['status'],
      claimedAt: lead.claimedAt,
      claimedBy: lead.claimedBy,
      score: lead.score ? parseInt(lead.score, 10) : undefined,
      metadata: lead.metadata ? JSON.parse(lead.metadata) : undefined,
      createdAt: lead.createdAt,
      updatedAt: lead.updatedAt,
    };
  }

  /**
   * Get period start date
   */
  private static getPeriodStartDate(now: Date, period: string): Date {
    const start = new Date(now);
    
    switch (period) {
      case 'today':
        start.setHours(0, 0, 0, 0);
        break;
      case 'week':
        start.setDate(start.getDate() - 7);
        break;
      case 'month':
        start.setMonth(start.getMonth() - 1);
        break;
      case 'year':
        start.setFullYear(start.getFullYear() - 1);
        break;
    }
    
    return start;
  }
}
