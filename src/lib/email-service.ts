import { emailTemplates } from './email-templates';
import { emailAPI } from './api-client';

interface EmailOptions {
  to: string;
  templateType: keyof typeof emailTemplates;
  data: Record<string, string | number | boolean>;
  userId?: string;
}

interface EmailLog {
  id: string;
  userId?: string;
  recipientEmail: string;
  templateType: string;
  subject: string;
  status: 'pending' | 'sent' | 'failed';
  retryCount: number;
  errorMessage?: string;
  metadata?: string;
  sentAt?: string;
  createdAt: string;
  updatedAt: string;
}

class EmailService {
  /**
   * Send email with template via backend API
   */
  async sendEmail(options: EmailOptions): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const { to, templateType, data, userId } = options;

    // Generate template content locally or let backend handle it
    // For now, we generate parts locally to keep the logic similar
    const template = emailTemplates[templateType](options.data);
    
    try {
      const response = await emailAPI.send({
        to,
        subject: template.subject,
        html: template.html,
        text: template.text,
        templateType,
        userId,
        data: options.data
      });

      if (response.success) {
        return {
          success: true,
          messageId: (response.data as any)?.messageId
        };
      } else {
        return {
          success: false,
          error: response.error?.message || 'Failed to send email'
        };
      }
    } catch (error) {
      console.error('Email service error:', error);
      return {
        success: false,
        error: String(error)
      };
    }
  }

  /**
   * Get email logs for a user from backend
   */
  async getEmailLogs(userId: string, limit = 50): Promise<EmailLog[]> {
    try {
      const response = await emailAPI.getLogs(userId);
      if (response.success && response.data) {
        return response.data as EmailLog[];
      }
      return [];
    } catch (error) {
      console.error('Error fetching email logs:', error);
      return [];
    }
  }

  /**
   * Get user email preferences from backend
   */
  async getUserPreferences(userId: string) {
    try {
      const response = await emailAPI.getPreferences(userId);
      if (response.success && response.data) {
        return response.data;
      }
      return null;
    } catch (error) {
      console.error('Error fetching preferences:', error);
      return null;
    }
  }

  /**
   * Update user email preferences via backend
   */
  async updateUserPreferences(userId: string, preferences: any) {
    try {
      const response = await emailAPI.updatePreferences(userId, preferences);
      return { success: response.success, error: response.error?.message };
    } catch (error) {
      console.error('Error updating preferences:', error);
      return { success: false, error: 'Failed to update preferences' };
    }
  }

  /**
   * Retry failed emails - backend should ideally handle this automatically
   */
  async retryFailedEmails(): Promise<number> {
    // This should now be handled by the backend worker/scheduler
    return 0;
  }
}

export const emailService = new EmailService();
