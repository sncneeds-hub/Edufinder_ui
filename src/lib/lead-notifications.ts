import { emailAPI } from './api-client';
import { Lead } from '@/types/monetization';

interface NotificationConfig {
  email: boolean;
  sms: boolean;
  whatsapp: boolean;
}

// Send email notification for new lead
export async function sendNewLeadNotification(
  lead: Lead,
  institutionEmail: string,
  config: NotificationConfig = { email: true, sms: false, whatsapp: false }
): Promise<void> {
  if (!config.email) return;

  try {
    await emailAPI.send({
      to: institutionEmail,
      subject: `🎓 New Lead: ${lead.studentName} interested in ${lead.courseInterest}`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #0D9488 0%, #0F766E 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1>🎓 New Student Inquiry</h1>
            <p>You have a new lead from EduFinder India</p>
          </div>
          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e2e8f0; border-top: none;">
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
              <h2>Lead Details</h2>
              <p><strong>Student Name:</strong> ${lead.studentName}</p>
              <p><strong>Email:</strong> ${lead.studentEmail}</p>
              <p><strong>Phone:</strong> ${lead.studentPhone}</p>
              <p><strong>Course Interest:</strong> ${lead.courseInterest}</p>
              ${lead.message ? `<p><strong>Message:</strong> ${lead.message}</p>` : ''}
              <p><strong>Lead Score:</strong> ${lead.score || 50}/100</p>
              <p><strong>Received:</strong> ${new Date(lead.createdAt).toLocaleString('en-IN')}</p>
            </div>
            <div style="text-align: center; margin-top: 30px;">
              <a href="${getAppUrl()}/institution-admin/leads" style="display: inline-block; background: #0D9488; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">View in Dashboard →</a>
            </div>
          </div>
        </div>
      `,
      text: `New Student Inquiry: ${lead.studentName} interested in ${lead.courseInterest}. View in dashboard: ${getAppUrl()}/institution-admin/leads`
    });
  } catch (error) {
    console.error('Error sending lead notification:', error);
  }
}

// Send email notification when lead is claimed
export async function sendLeadClaimedNotification(
  lead: Lead,
  claimedByEmail: string
): Promise<void> {
  try {
    await emailAPI.send({
      to: claimedByEmail,
      subject: `✅ Lead Claimed: ${lead.studentName}`,
      html: `<p>You have successfully claimed the lead for <strong>${lead.studentName}</strong>.</p>`,
      text: `You have successfully claimed the lead for ${lead.studentName}.`
    });
  } catch (error) {
    console.error('Error sending claimed notification:', error);
  }
}

// Send reminder for unclaimed leads
export async function sendUnclaimedLeadReminder(
  lead: Lead,
  institutionEmail: string
): Promise<void> {
  try {
    await emailAPI.send({
      to: institutionEmail,
      subject: `⏰ Reminder: Unclaimed Lead - ${lead.studentName}`,
      html: `<p>Student <strong>${lead.studentName}</strong> showed interest in ${lead.courseInterest} but the lead is still unclaimed.</p>`,
      text: `Reminder: Student ${lead.studentName} showed interest in ${lead.courseInterest} but the lead is still unclaimed.`
    });
  } catch (error) {
    console.error('Error sending reminder:', error);
  }
}

// Get app URL dynamically
function getAppUrl(): string {
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return 'https://edufinder-india-v5-fv3dmol2.sites.blink.new';
}

// Export all notification functions
export const leadNotifications = {
  sendNewLead: sendNewLeadNotification,
  sendClaimed: sendLeadClaimedNotification,
  sendReminder: sendUnclaimedLeadReminder,
};
