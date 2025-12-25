/**
 * Email Helpers - Common email sending patterns
 * 
 * This file provides helper functions for sending emails throughout the app.
 * All functions are async and non-blocking.
 */

import { emailService } from './email-service';

/**
 * Send subscription confirmation email
 */
export async function sendSubscriptionConfirmation(params: {
  userEmail: string;
  userId: string;
  planName: string;
  amount: number;
  billingCycle: 'monthly' | 'yearly';
  startDate: string;
  nextBilling: string;
  leadCredits: number;
  dashboardUrl: string;
}) {
  try {
    await emailService.sendEmail({
      to: params.userEmail,
      templateType: 'subscriptionConfirmation',
      data: {
        planName: params.planName,
        amount: params.amount,
        billingCycle: params.billingCycle,
        startDate: params.startDate,
        nextBilling: params.nextBilling,
        leadCredits: params.leadCredits,
        dashboardUrl: params.dashboardUrl
      },
      userId: params.userId
    });
  } catch (error) {
    console.error('Failed to send subscription confirmation:', error);
  }
}

/**
 * Send monthly analytics report
 */
export async function sendMonthlyAnalytics(params: {
  userEmail: string;
  userId: string;
  institutionName: string;
  month: string;
  totalLeads: number;
  pageViews: number;
  conversionRate: number;
  responseTime: number;
  insight: string;
}) {
  try {
    await emailService.sendEmail({
      to: params.userEmail,
      templateType: 'monthlyAnalytics',
      data: {
        institutionName: params.institutionName,
        month: params.month,
        totalLeads: params.totalLeads,
        pageViews: params.pageViews,
        conversionRate: params.conversionRate,
        responseTime: params.responseTime,
        insight: params.insight
      },
      userId: params.userId
    });
  } catch (error) {
    console.error('Failed to send monthly analytics:', error);
  }
}

/**
 * Send email verification
 */
export async function sendEmailVerification(params: {
  userEmail: string;
  userName: string;
  verificationUrl: string;
}) {
  try {
    await emailService.sendEmail({
      to: params.userEmail,
      templateType: 'emailVerification',
      data: {
        userName: params.userName,
        verificationUrl: params.verificationUrl
      }
    });
  } catch (error) {
    console.error('Failed to send email verification:', error);
  }
}

/**
 * Send lead received notification to institution
 */
export async function sendLeadReceivedEmail(params: {
  institutionEmail: string;
  institutionName: string;
  institutionId: string;
  leadData: {
    studentName: string;
    email: string;
    phone: string;
    courseInterested?: string;
    message?: string;
    createdAt: string;
  };
  dashboardUrl: string;
}) {
  try {
    await emailService.sendEmail({
      to: params.institutionEmail,
      templateType: 'leadReceived',
      data: {
        institutionName: params.institutionName,
        studentName: params.leadData.studentName,
        email: params.leadData.email,
        phone: params.leadData.phone,
        courseInterested: params.leadData.courseInterested || 'Not specified',
        message: params.leadData.message || 'No message provided',
        createdAt: params.leadData.createdAt,
        dashboardUrl: params.dashboardUrl
      },
      userId: params.institutionId
    });
  } catch (error) {
    console.error('Failed to send lead notification:', error);
  }
}

/**
 * Send lead claimed notification
 */
export async function sendLeadClaimedEmail(params: {
  institutionEmail: string;
  institutionId: string;
  leadId: string;
  studentName: string;
  claimedBy: string;
  claimedAt: string;
}) {
  try {
    await emailService.sendEmail({
      to: params.institutionEmail,
      templateType: 'leadClaimed',
      data: {
        leadId: params.leadId,
        studentName: params.studentName,
        claimedBy: params.claimedBy,
        claimedAt: params.claimedAt
      },
      userId: params.institutionId
    });
  } catch (error) {
    console.error('Failed to send lead claimed notification:', error);
  }
}

/**
 * Batch send emails (useful for newsletters, announcements)
 */
export async function sendBatchEmails(
  recipients: Array<{ email: string; userId?: string }>,
  templateType: 'monthlyAnalytics' | 'subscriptionConfirmation',
  dataFn: (recipient: { email: string; userId?: string }) => Record<string, string | number | boolean>
) {
  const promises = recipients.map(recipient =>
    emailService.sendEmail({
      to: recipient.email,
      templateType,
      data: dataFn(recipient),
      userId: recipient.userId
    }).catch(err => {
      console.error(`Failed to send email to ${recipient.email}:`, err);
      return null;
    })
  );

  const results = await Promise.allSettled(promises);
  const successful = results.filter(r => r.status === 'fulfilled').length;
  const failed = results.filter(r => r.status === 'rejected').length;

  return { successful, failed, total: recipients.length };
}

/**
 * Example: Schedule monthly analytics emails for all institutions
 */
export async function scheduleMonthlyAnalytics() {
  // This would be called by a cron job or scheduled task
  // For now, it's just a placeholder showing how to use batch sending
  
  try {
    // Fetch all active institutions
    // const institutions = await fetchActiveInstitutions();
    
    const institutions = [
      {
        email: 'institution1@example.com',
        userId: 'inst_1',
        name: 'ABC College',
        stats: {
          totalLeads: 45,
          pageViews: 1200,
          conversionRate: 15,
          responseTime: 4
        }
      }
    ];

    const results = await sendBatchEmails(
      institutions.map(i => ({ email: i.email, userId: i.userId })),
      'monthlyAnalytics',
      (recipient) => {
        const inst = institutions.find(i => i.email === recipient.email);
        return {
          institutionName: inst?.name || 'Your Institution',
          month: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
          totalLeads: inst?.stats.totalLeads || 0,
          pageViews: inst?.stats.pageViews || 0,
          conversionRate: inst?.stats.conversionRate || 0,
          responseTime: inst?.stats.responseTime || 0,
          insight: 'Your response time has improved by 20% compared to last month!'
        };
      }
    );

    console.log(`Monthly analytics sent: ${results.successful} successful, ${results.failed} failed`);
    return results;
  } catch (error) {
    console.error('Error scheduling monthly analytics:', error);
    throw error;
  }
}
