import { leadAPI } from './api-client';
import { Lead, LeadStats } from '@/types/monetization';
import { sendNewLeadNotification } from './lead-notifications';

// Calculate lead quality score based on provided data
export function calculateLeadScore(data: {
  name: string;
  email: string;
  phone: string;
  interestedIn: string;
  message?: string;
}): number {
  let score = 50; // Base score

  // Has detailed message
  if (data.message && data.message.trim().length > 20) score += 15;

  // Valid email domain
  if (data.email.includes('.edu') || data.email.includes('.ac')) score += 10;

  // Phone number format
  if (data.phone.match(/^[+]?[\d\s-()]+$/)) score += 10;

  // Name completeness (has first and last name)
  if (data.name.trim().split(' ').length >= 2) score += 15;

  return Math.min(score, 100);
}

// Create a new lead
export async function createLead(
  leadData: {
    institutionId: string;
    name: string;
    email: string;
    phone: string;
    interestedIn: string;
    message?: string;
    source?: string;
    metadata?: any;
  },
  notificationConfig?: {
    enabled: boolean;
    institutionEmail?: string;
  }
): Promise<Lead> {
  const score = calculateLeadScore(leadData);

  const response = await leadAPI.submit({
    institutionId: leadData.institutionId,
    name: leadData.name,
    email: leadData.email,
    phone: leadData.phone,
    interestedIn: leadData.interestedIn,
    message: leadData.message || '',
    source: leadData.source || 'profile',
    status: 'new',
    score,
    metadata: leadData.metadata,
  });

  if (!response.success || !response.data) {
    throw new Error(response.error?.message || 'Failed to create lead');
  }

  const createdLead = response.data as Lead;

  // Send notification if enabled and email provided
  if (notificationConfig?.enabled && notificationConfig?.institutionEmail) {
    // Send notification asynchronously - don't wait for it
    sendNewLeadNotification(createdLead, notificationConfig.institutionEmail, {
      email: true,
      sms: false,
      whatsapp: false,
    }).catch((error) => {
      console.error('Failed to send lead notification:', error);
    });
  }

  return createdLead;
}

// Get all leads for an institution
export async function getLeadsByInstitution(institutionId: string): Promise<Lead[]> {
  const response = await leadAPI.getAll(institutionId);

  if (response.success && response.data) {
    return response.data.data as Lead[];
  }
  return [];
}

// Update lead status
export async function updateLeadStatus(
  leadId: string,
  status: Lead['status'],
  claimedBy?: string
): Promise<Lead> {
  const updates: any = {
    status,
  };

  if (status === 'claimed' && claimedBy) {
    updates.claimedAt = new Date().toISOString();
    updates.claimedBy = claimedBy;
  }

  const response = await leadAPI.update(leadId, updates);

  if (!response.success || !response.data) {
    throw new Error(response.error?.message || 'Failed to update lead');
  }

  return response.data as Lead;
}

// Check if lead can be claimed (48-hour window)
export function canClaimLead(lead: Lead): boolean {
  if (lead.status !== 'new') return false;

  const createdAt = new Date(lead.createdAt);
  const now = new Date();
  const hoursDiff = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);

  return hoursDiff <= 48;
}

// Get lead statistics for an institution
export async function getLeadStats(
  institutionId: string,
  period: 'today' | 'week' | 'month' | 'year' = 'month'
): Promise<LeadStats> {
  // This could be a specific analytics endpoint or calculated from fetched leads
  const leads = await getLeadsByInstitution(institutionId);
  
  // Calculate stats locally for now or use a stats endpoint if available
  const totalLeads = leads.length;
  const claimedLeads = leads.filter((l) => l.status === 'claimed' || l.status === 'contacted' || l.status === 'converted').length;
  const convertedLeads = leads.filter((l) => l.status === 'converted').length;
  const averageScore = totalLeads > 0 ? leads.reduce((sum, l) => sum + (l.score || 0), 0) / totalLeads : 0;
  const conversionRate = claimedLeads > 0 ? (convertedLeads / claimedLeads) * 100 : 0;

  return {
    institutionId,
    period,
    totalLeads,
    claimedLeads,
    convertedLeads,
    averageScore: Math.round(averageScore),
    conversionRate: Math.round(conversionRate),
    topSources: [],
    topCourses: [],
  };
}

// Export leads to CSV
export function exportLeadsToCSV(leads: Lead[]): string {
  const headers = [
    'ID',
    'Student Name',
    'Email',
    'Phone',
    'Course Interest',
    'Status',
    'Score',
    'Source',
    'Message',
    'Created At',
    'Claimed At',
  ];

  const rows = leads.map((lead) => [
    lead.id || (lead as any)._id,
    lead.name,
    lead.email,
    lead.phone,
    lead.interestedIn,
    lead.status,
    lead.score?.toString() || '',
    lead.source,
    lead.message?.replace(/"/g, '""') || '',
    new Date(lead.createdAt).toLocaleString(),
    lead.claimedAt ? new Date(lead.claimedAt).toLocaleString() : '',
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
  ].join('\n');

  return csvContent;
}

// Download CSV file
export function downloadCSV(csvContent: string, filename: string = 'leads-export.csv'): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
