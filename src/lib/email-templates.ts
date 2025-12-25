// Email templates for the notification system

interface TemplateData {
  [key: string]: string | number | boolean;
}

export const emailTemplates = {
  leadReceived: (data: TemplateData) => ({
    subject: `New Lead: ${data.studentName} - ${data.institutionName}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.1); }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 32px 24px; text-align: center; }
            .header h1 { margin: 0; font-size: 28px; font-weight: 700; }
            .content { padding: 32px 24px; }
            .lead-info { background-color: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0; }
            .lead-info-item { margin: 12px 0; }
            .lead-info-label { font-weight: 600; color: #495057; display: inline-block; width: 140px; }
            .lead-info-value { color: #212529; }
            .button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: 600; margin: 20px 0; transition: transform 0.2s; }
            .button:hover { transform: translateY(-2px); }
            .footer { background-color: #f8f9fa; padding: 24px; text-align: center; color: #6c757d; font-size: 14px; }
            .alert-badge { display: inline-block; background-color: #28a745; color: white; padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; margin-bottom: 16px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎓 New Lead Received</h1>
            </div>
            <div class="content">
              <div class="alert-badge">NEW INQUIRY</div>
              <p style="font-size: 16px; color: #212529;">You have received a new lead for <strong>${data.institutionName}</strong>.</p>
              
              <div class="lead-info">
                <div class="lead-info-item">
                  <span class="lead-info-label">Student Name:</span>
                  <span class="lead-info-value">${data.studentName}</span>
                </div>
                <div class="lead-info-item">
                  <span class="lead-info-label">Email:</span>
                  <span class="lead-info-value">${data.email}</span>
                </div>
                <div class="lead-info-item">
                  <span class="lead-info-label">Phone:</span>
                  <span class="lead-info-value">${data.phone}</span>
                </div>
                <div class="lead-info-item">
                  <span class="lead-info-label">Course Interested:</span>
                  <span class="lead-info-value">${data.courseInterested || 'Not specified'}</span>
                </div>
                <div class="lead-info-item">
                  <span class="lead-info-label">Message:</span>
                  <span class="lead-info-value">${data.message || 'No message provided'}</span>
                </div>
                <div class="lead-info-item">
                  <span class="lead-info-label">Lead Date:</span>
                  <span class="lead-info-value">${new Date(data.createdAt as string).toLocaleString()}</span>
                </div>
              </div>

              <div style="text-align: center;">
                <a href="${data.dashboardUrl}" class="button">View Lead Details</a>
              </div>

              <p style="margin-top: 24px; color: #6c757d; font-size: 14px;">
                💡 <strong>Pro Tip:</strong> Responding quickly increases conversion rates by 40%. Reach out to this lead within 24 hours for best results.
              </p>
            </div>
            <div class="footer">
              <p>EduFinder India - Connecting Education Opportunities</p>
              <p style="font-size: 12px; margin-top: 8px;">You received this email because you manage ${data.institutionName}</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
New Lead Received

Institution: ${data.institutionName}
Student: ${data.studentName}
Email: ${data.email}
Phone: ${data.phone}
Course: ${data.courseInterested || 'Not specified'}
Message: ${data.message || 'No message'}
Date: ${new Date(data.createdAt as string).toLocaleString()}

View lead details: ${data.dashboardUrl}

EduFinder India
    `
  }),

  leadClaimed: (data: TemplateData) => ({
    subject: `Lead Claimed: ${data.studentName}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.1); }
            .header { background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 32px 24px; text-align: center; }
            .header h1 { margin: 0; font-size: 28px; font-weight: 700; }
            .content { padding: 32px 24px; }
            .info-box { background-color: #f8f9fa; border-left: 4px solid #28a745; padding: 20px; margin: 20px 0; }
            .footer { background-color: #f8f9fa; padding: 24px; text-align: center; color: #6c757d; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✅ Lead Claimed Successfully</h1>
            </div>
            <div class="content">
              <p style="font-size: 16px; color: #212529;">Great news! The lead for <strong>${data.studentName}</strong> has been claimed by <strong>${data.claimedBy}</strong>.</p>
              
              <div class="info-box">
                <p><strong>Lead ID:</strong> ${data.leadId}</p>
                <p><strong>Claimed At:</strong> ${new Date(data.claimedAt as string).toLocaleString()}</p>
                <p><strong>Status:</strong> In Progress</p>
              </div>

              <p style="color: #6c757d; font-size: 14px;">
                The assigned team member will follow up with the student within 24 hours.
              </p>
            </div>
            <div class="footer">
              <p>EduFinder India - Lead Management System</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Lead Claimed Successfully

Student: ${data.studentName}
Claimed By: ${data.claimedBy}
Claimed At: ${new Date(data.claimedAt as string).toLocaleString()}
Lead ID: ${data.leadId}

EduFinder India
    `
  }),

  subscriptionConfirmation: (data: TemplateData) => ({
    subject: `Subscription Confirmed - ${data.planName}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.1); }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 32px 24px; text-align: center; }
            .header h1 { margin: 0; font-size: 28px; font-weight: 700; }
            .content { padding: 32px 24px; }
            .plan-details { background-color: #f8f9fa; border-radius: 8px; padding: 24px; margin: 24px 0; }
            .plan-feature { padding: 10px 0; border-bottom: 1px solid #dee2e6; }
            .plan-feature:last-child { border-bottom: none; }
            .button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: 600; margin: 20px 0; }
            .footer { background-color: #f8f9fa; padding: 24px; text-align: center; color: #6c757d; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Welcome to ${data.planName}</h1>
            </div>
            <div class="content">
              <p style="font-size: 16px; color: #212529;">Thank you for subscribing to EduFinder India!</p>
              
              <div class="plan-details">
                <h3 style="margin-top: 0; color: #667eea;">Subscription Details</h3>
                <div class="plan-feature">
                  <strong>Plan:</strong> ${data.planName}
                </div>
                <div class="plan-feature">
                  <strong>Amount:</strong> ₹${data.amount}/${data.billingCycle}
                </div>
                <div class="plan-feature">
                  <strong>Start Date:</strong> ${new Date(data.startDate as string).toLocaleDateString()}
                </div>
                <div class="plan-feature">
                  <strong>Next Billing:</strong> ${new Date(data.nextBilling as string).toLocaleDateString()}
                </div>
                <div class="plan-feature">
                  <strong>Lead Credits:</strong> ${data.leadCredits}
                </div>
              </div>

              <div style="text-align: center;">
                <a href="${data.dashboardUrl}" class="button">Access Your Dashboard</a>
              </div>

              <p style="margin-top: 24px; color: #6c757d; font-size: 14px;">
                Need help? Our support team is available 24/7 at support@edufinder.in
              </p>
            </div>
            <div class="footer">
              <p>EduFinder India</p>
              <p style="font-size: 12px; margin-top: 8px;">If you have any questions, reply to this email</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Subscription Confirmed

Plan: ${data.planName}
Amount: ₹${data.amount}/${data.billingCycle}
Start Date: ${new Date(data.startDate as string).toLocaleDateString()}
Next Billing: ${new Date(data.nextBilling as string).toLocaleDateString()}
Lead Credits: ${data.leadCredits}

Access your dashboard: ${data.dashboardUrl}

EduFinder India
    `
  }),

  monthlyAnalytics: (data: TemplateData) => ({
    subject: `Your Monthly Analytics Report - ${data.month}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.1); }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 32px 24px; text-align: center; }
            .header h1 { margin: 0; font-size: 28px; font-weight: 700; }
            .content { padding: 32px 24px; }
            .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 24px 0; }
            .stat-card { background-color: #f8f9fa; border-radius: 8px; padding: 20px; text-align: center; }
            .stat-number { font-size: 32px; font-weight: 700; color: #667eea; margin: 8px 0; }
            .stat-label { color: #6c757d; font-size: 14px; }
            .footer { background-color: #f8f9fa; padding: 24px; text-align: center; color: #6c757d; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>📊 Monthly Analytics Report</h1>
              <p style="margin: 8px 0 0; opacity: 0.9;">${data.month}</p>
            </div>
            <div class="content">
              <p style="font-size: 16px; color: #212529;">Here's how <strong>${data.institutionName}</strong> performed this month:</p>
              
              <div class="stats-grid">
                <div class="stat-card">
                  <div class="stat-number">${data.totalLeads}</div>
                  <div class="stat-label">Total Leads</div>
                </div>
                <div class="stat-card">
                  <div class="stat-number">${data.pageViews}</div>
                  <div class="stat-label">Page Views</div>
                </div>
                <div class="stat-card">
                  <div class="stat-number">${data.conversionRate}%</div>
                  <div class="stat-label">Conversion Rate</div>
                </div>
                <div class="stat-card">
                  <div class="stat-number">${data.responseTime}h</div>
                  <div class="stat-label">Avg Response Time</div>
                </div>
              </div>

              <div style="background-color: #e7f3ff; border-left: 4px solid #667eea; padding: 16px; margin: 24px 0; border-radius: 4px;">
                <p style="margin: 0; color: #495057;">
                  <strong>💡 Insight:</strong> ${data.insight}
                </p>
              </div>

              <p style="color: #6c757d; font-size: 14px;">
                View detailed analytics in your dashboard for more insights and trends.
              </p>
            </div>
            <div class="footer">
              <p>EduFinder India - Analytics Report</p>
              <p style="font-size: 12px; margin-top: 8px;">Sent on ${new Date().toLocaleDateString()}</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Monthly Analytics Report - ${data.month}

${data.institutionName}

Total Leads: ${data.totalLeads}
Page Views: ${data.pageViews}
Conversion Rate: ${data.conversionRate}%
Avg Response Time: ${data.responseTime}h

Insight: ${data.insight}

EduFinder India
    `
  }),

  passwordReset: (data: TemplateData) => ({
    subject: 'Reset Your Password - EduFinder India',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.1); }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 32px 24px; text-align: center; }
            .header h1 { margin: 0; font-size: 28px; font-weight: 700; }
            .content { padding: 32px 24px; }
            .button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: 600; margin: 20px 0; }
            .warning-box { background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 16px; margin: 24px 0; border-radius: 4px; }
            .footer { background-color: #f8f9fa; padding: 24px; text-align: center; color: #6c757d; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Password Reset Request</h1>
            </div>
            <div class="content">
              <p style="font-size: 16px; color: #212529;">Hi ${data.userName},</p>
              <p>We received a request to reset your password for your EduFinder India account.</p>
              
              <div style="text-align: center; margin: 32px 0;">
                <a href="${data.resetUrl}" class="button">Reset Password</a>
              </div>

              <p style="color: #6c757d; font-size: 14px;">
                This link will expire in <strong>1 hour</strong> for security reasons.
              </p>

              <div class="warning-box">
                <p style="margin: 0; color: #856404; font-size: 14px;">
                  ⚠️ If you didn't request this password reset, please ignore this email or contact support if you have concerns.
                </p>
              </div>

              <p style="color: #6c757d; font-size: 14px; margin-top: 24px;">
                For security, this link can only be used once. If you need another reset link, please request a new one.
              </p>
            </div>
            <div class="footer">
              <p>EduFinder India</p>
              <p style="font-size: 12px; margin-top: 8px;">If the button doesn't work, copy this link: ${data.resetUrl}</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Password Reset Request

Hi ${data.userName},

We received a request to reset your password for your EduFinder India account.

Click this link to reset your password: ${data.resetUrl}

This link will expire in 1 hour.

If you didn't request this, please ignore this email.

EduFinder India
    `
  }),

  emailVerification: (data: TemplateData) => ({
    subject: 'Verify Your Email - EduFinder India',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.1); }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 32px 24px; text-align: center; }
            .header h1 { margin: 0; font-size: 28px; font-weight: 700; }
            .content { padding: 32px 24px; }
            .button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: 600; margin: 20px 0; }
            .footer { background-color: #f8f9fa; padding: 24px; text-align: center; color: #6c757d; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✉️ Verify Your Email</h1>
            </div>
            <div class="content">
              <p style="font-size: 16px; color: #212529;">Hi ${data.userName},</p>
              <p>Welcome to EduFinder India! Please verify your email address to complete your registration.</p>
              
              <div style="text-align: center; margin: 32px 0;">
                <a href="${data.verificationUrl}" class="button">Verify Email Address</a>
              </div>

              <p style="color: #6c757d; font-size: 14px;">
                This link will expire in <strong>24 hours</strong>.
              </p>

              <p style="color: #6c757d; font-size: 14px; margin-top: 24px;">
                Once verified, you'll have full access to all features including lead management, analytics, and more.
              </p>
            </div>
            <div class="footer">
              <p>EduFinder India</p>
              <p style="font-size: 12px; margin-top: 8px;">If the button doesn't work, copy this link: ${data.verificationUrl}</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Verify Your Email

Hi ${data.userName},

Welcome to EduFinder India! Please verify your email address.

Click this link: ${data.verificationUrl}

This link will expire in 24 hours.

EduFinder India
    `
  }),

  contactFormResponse: (data: TemplateData) => ({
    subject: `Thank You for Contacting EduFinder India`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.1); }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 32px 24px; text-align: center; }
            .header h1 { margin: 0; font-size: 28px; font-weight: 700; }
            .content { padding: 32px 24px; }
            .message-box { background-color: #f8f9fa; border-left: 4px solid #667eea; padding: 20px; margin: 24px 0; border-radius: 4px; }
            .footer { background-color: #f8f9fa; padding: 24px; text-align: center; color: #6c757d; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>📧 Message Received</h1>
            </div>
            <div class="content">
              <p style="font-size: 16px; color: #212529;">Hi ${data.name},</p>
              <p>Thank you for reaching out to EduFinder India! We've received your message and our team will respond within 24 hours.</p>
              
              <div class="message-box">
                <p><strong>Your Message:</strong></p>
                <p style="color: #495057; white-space: pre-wrap;">${data.message}</p>
              </div>

              <p style="color: #6c757d; font-size: 14px;">
                <strong>Reference ID:</strong> ${data.ticketId}
              </p>

              <p style="color: #6c757d; font-size: 14px; margin-top: 24px;">
                In the meantime, you can explore our <a href="${data.websiteUrl}" style="color: #667eea;">website</a> or check out our <a href="${data.faqUrl}" style="color: #667eea;">FAQs</a>.
              </p>
            </div>
            <div class="footer">
              <p>EduFinder India</p>
              <p style="font-size: 12px; margin-top: 8px;">Need immediate help? Call us at +91-XXXX-XXXXXX</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Message Received

Hi ${data.name},

Thank you for contacting EduFinder India! We've received your message and will respond within 24 hours.

Your Message:
${data.message}

Reference ID: ${data.ticketId}

EduFinder India
    `
  })
};
