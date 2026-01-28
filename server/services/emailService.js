const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.isConfigured = this.checkConfiguration();
    this.transporter = this.createTransporter();
    
    if (this.isConfigured) {
      console.log('✅ Email service configured successfully');
      this.verifyConnection();
    } else {
      console.warn('⚠️ Email service running in demo mode. Emails will be logged but not sent.');
    }
  }

  checkConfiguration() {
    // Check if email credentials are provided
    const hasCredentials = process.env.EMAIL_USER && process.env.EMAIL_PASS;
    
    // Return false if credentials are missing or if they're the placeholder values
    if (!hasCredentials || 
        process.env.EMAIL_PASS === 'your_app_password' ||
        process.env.EMAIL_USER === 'your_email@gmail.com') {
      return false;
    }
    
    return true;
  }

  createTransporter() {
    if (!this.isConfigured) {
      // Return a mock transporter that logs instead of sending emails
      return {
        sendMail: (mailOptions) => {
          console.log('📧 DEMO EMAIL (not sent):', {
            to: mailOptions.to,
            subject: mailOptions.subject,
            time: new Date().toISOString()
          });
          return Promise.resolve({ messageId: 'demo-message-id' });
        },
        verify: () => {
          console.log('✅ Mock email verification completed');
          return Promise.resolve(true);
        }
      };
    }

    // Create real transporter if credentials are configured
    try {
      return nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT || '587', 10),
        secure: String(process.env.EMAIL_SECURE).toLowerCase() === 'true' || false,  // Default to false
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
        tls: {
          rejectUnauthorized: false  // Add this to prevent SSL issues
        }
      });
    } catch (error) {
      console.error('❌ Error creating email transporter:', error.message);
      this.isConfigured = false;
      // Return mock transporter as fallback
      return this.createTransporter();
    }
  }

  async verifyConnection() {
    if (!this.isConfigured) return;
    
    try {
      await this.transporter.verify();
      console.log('✅ Email transporter verified successfully');
    } catch (error) {
      console.error('❌ Email transporter verification failed:', error.message);
      console.warn('⚠️ Switching to demo mode due to email configuration issues');
      this.isConfigured = false;
      // Recreate transporter in demo mode
      this.transporter = this.createTransporter();
    }
  }

  async sendNewInquiryNotification(inquiry, adminEmails = []) {
    if (!adminEmails.length) {
      console.log('No admin emails configured for notifications');
      return;
    }

    const subject = 'New Inquiry Received - MACOHST';
    const html = this.generateNewInquiryEmail(inquiry);

    try {
      const result = await this.transporter.sendMail({
        from: process.env.EMAIL_FROM || `"MACOHST Admissions" <${process.env.EMAIL_USER}>`,
        to: adminEmails.join(','),
        subject,
        html,
      });

      if (this.isConfigured) {
        console.log('✅ New inquiry notification sent:', result.messageId);
      } else {
        console.log('📧 New inquiry notification logged (demo mode)');
      }
      return result;
    } catch (error) {
      console.error('❌ Error sending inquiry notification:', error.message);
      // Don't throw error in demo mode, just log it
      if (!this.isConfigured) {
        console.log('📧 Email would have been sent in production mode');
        return { messageId: 'demo-error-fallback' };
      }
      // Even in configured mode, don't crash the server
      console.log('📧 Email service error (non-critical):', error.message);
      return { messageId: 'error-fallback' };
    }
  }

  async sendStudentEmailVerification(student, verifyUrl) {
    const to = student.email;
    const subject = 'Verify your MACOHST student email';
    const html = `
      <div style="font-family:Segoe UI,Arial,sans-serif;max-width:600px;margin:auto">
        <h2 style="color:#0ea5e9">MACOHST Student Email Verification</h2>
        <p>Hello ${student.firstName || 'Student'},</p>
        <p>Please verify your email by clicking the button below:</p>
        <p><a href="${verifyUrl}" style="background:#0ea5e9;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none;">Verify Email</a></p>
        <p>Or copy this link:</p>
        <p style="word-break:break-all;color:#0369a1">${verifyUrl}</p>
        <p>Thank you,<br/>MACOHST Admissions</p>
      </div>
    `;
    try {
      return await this.transporter.sendMail({
        from: process.env.EMAIL_FROM || `"MACOHST" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
      });
    } catch (error) {
      console.error('❌ Error sending verification email:', error.message);
      if (!this.isConfigured) {
        console.log('📧 Verification email would have been sent in production mode');
        return { messageId: 'demo-verification' };
      }
      // Even in configured mode, don't crash the server
      console.log('📧 Email service error (non-critical):', error.message);
      return { messageId: 'verification-error-fallback' };
    }
  }

  // New method for application notifications
  async sendNewApplicationNotification(application, adminEmails = []) {
    if (!adminEmails.length) {
      console.log('No admin emails configured for application notifications');
      return;
    }

    const subject = 'New Application Received - MACOHST';
    const html = this.generateNewApplicationEmail(application);

    try {
      const result = await this.transporter.sendMail({
        from: process.env.EMAIL_FROM || `"MACOHST Admissions" <${process.env.EMAIL_USER}>`,
        to: adminEmails.join(','),
        subject,
        html,
      });

      if (this.isConfigured) {
        console.log('✅ New application notification sent:', result.messageId);
      } else {
        console.log('📧 New application notification logged (demo mode)');
      }
      return result;
    } catch (error) {
      console.error('❌ Error sending application notification:', error.message);
      // Don't throw error in demo mode, just log it
      if (!this.isConfigured) {
        console.log('📧 Application notification would have been sent in production mode');
        return { messageId: 'demo-app-error-fallback' };
      }
      // Even in configured mode, don't crash the server
      console.log('📧 Email service error (non-critical):', error.message);
      return { messageId: 'app-error-fallback' };
    }
  }

  // New method for status update notifications
  async sendApplicationStatusUpdate(application, studentEmail) {
    if (!studentEmail) {
      console.log('No student email provided for status update notification');
      return;
    }

    const subject = `Application Status Update - MACOHST (${application.status})`;
    const html = this.generateStatusUpdateEmail(application);

    try {
      const result = await this.transporter.sendMail({
        from: process.env.EMAIL_FROM || `"MACOHST Admissions" <${process.env.EMAIL_USER}>`,
        to: studentEmail,
        subject,
        html,
      });

      if (this.isConfigured) {
        console.log('✅ Application status update sent:', result.messageId);
      } else {
        console.log('📧 Application status update logged (demo mode)');
      }
      return result;
    } catch (error) {
      console.error('❌ Error sending status update notification:', error.message);
      // Don't throw error in demo mode, just log it
      if (!this.isConfigured) {
        console.log('📧 Status update notification would have been sent in production mode');
        return { messageId: 'demo-status-error-fallback' };
      }
      // Even in configured mode, don't crash the server
      console.log('📧 Email service error (non-critical):', error.message);
      return { messageId: 'status-error-fallback' };
    }
  }

  generateNewInquiryEmail(inquiry) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #0ea5e9 0%, #0369a1 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-top: none; }
          .footer { background: #1e293b; color: #94a3b8; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; font-size: 12px; }
          .info-box { background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #0ea5e9; margin: 15px 0; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>MACOHST Admissions</h1>
          <p>New Inquiry Notification</p>
        </div>
        
        <div class="content">
          <h2>New Inquiry Received</h2>
          <p>A new inquiry has been submitted through the MACOHST website contact form.</p>
          
          <div class="info-box">
            <h3 style="margin-top: 0; color: #0ea5e9;">Inquiry Details</h3>
            <p><strong>Name:</strong> ${inquiry.name}</p>
            <p><strong>Email:</strong> ${inquiry.email}</p>
            <p><strong>Phone:</strong> ${inquiry.phone || 'Not provided'}</p>
            <p><strong>Subject:</strong> ${inquiry.subject}</p>
            <p><strong>Message:</strong> ${inquiry.message}</p>
            <p><strong>Date:</strong> ${new Date(inquiry.date).toLocaleDateString('en-NG', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}</p>
          </div>
          
          <p>Please respond to this inquiry within 24 hours.</p>
        </div>
        
        <div class="footer">
          <p>This is an automated message from MACOHST Inquiry System.</p>
          <p>Please do not reply to this email.</p>
          <p>© ${new Date().getFullYear()} Mahmud Amin College of Health Science and Technology</p>
        </div>
      </body>
      </html>
    `;
  }

  generateNewApplicationEmail(application) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #0ea5e9 0%, #0369a1 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-top: none; }
          .footer { background: #1e293b; color: #94a3b8; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; font-size: 12px; }
          .info-box { background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #0ea5e9; margin: 15px 0; }
          .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-weight: bold; }
          .status-pending { background: #fef3c7; color: #92400e; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>MACOHST Admissions</h1>
          <p>New Application Received</p>
        </div>
        
        <div class="content">
          <h2>New Application Submitted</h2>
          <p>A new application has been submitted to MACOHST.</p>
          
          <div class="info-box">
            <h3 style="margin-top: 0; color: #0ea5e9;">Application Details</h3>
            <p><strong>Application ID:</strong> ${application._id}</p>
            <p><strong>Student Name:</strong> ${application.firstName} ${application.lastName}</p>
            <p><strong>Program:</strong> ${application.program || 'Not specified'}</p>
            <p><strong>Email:</strong> ${application.email}</p>
            <p><strong>Phone:</strong> ${application.phone || 'Not provided'}</p>
            <p><strong>Status:</strong> <span class="status-badge status-pending">${application.status || 'Pending'}</span></p>
            <p><strong>Submission Date:</strong> ${new Date(application.createdAt).toLocaleDateString('en-NG', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}</p>
          </div>
          
          <p>Please review this application in the admin panel.</p>
        </div>
        
        <div class="footer">
          <p>This is an automated message from MACOHST Application System.</p>
          <p>Please do not reply to this email.</p>
          <p>© ${new Date().getFullYear()} Mahmud Amin College of Health Science and Technology</p>
        </div>
      </body>
      </html>
    `;
  }

  generateStatusUpdateEmail(application) {
    const statusColors = {
      'Pending': '#f59e0b',
      'Under Review': '#3b82f6',
      'Accepted': '#10b981',
      'Rejected': '#ef4444'
    };
    
    const statusColor = statusColors[application.status] || '#6b7280';
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #0ea5e9 0%, #0369a1 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-top: none; }
          .footer { background: #1e293b; color: #94a3b8; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; font-size: 12px; }
          .info-box { background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #0ea5e9; margin: 15px 0; }
          .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-weight: bold; background: ${statusColor}; color: white; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>MACOHST Admissions</h1>
          <p>Application Status Update</p>
        </div>
        
        <div class="content">
          <h2>Application Status Changed</h2>
          <p>The status of your application to MACOHST has been updated.</p>
          
          <div class="info-box">
            <h3 style="margin-top: 0; color: #0ea5e9;">Application Details</h3>
            <p><strong>Student Name:</strong> ${application.firstName} ${application.lastName}</p>
            <p><strong>Program:</strong> ${application.program || 'Not specified'}</p>
            <p><strong>New Status:</strong> <span class="status-badge">${application.status}</span></p>
            <p><strong>Last Updated:</strong> ${new Date(application.updatedAt).toLocaleDateString('en-NG', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}</p>
          </div>
          
          <p>If you have any questions, please contact the admissions office.</p>
        </div>
        
        <div class="footer">
          <p>This is an automated message from MACOHST Application System.</p>
          <p>Please do not reply to this email.</p>
          <p>© ${new Date().getFullYear()} Mahmud Amin College of Health Science and Technology</p>
        </div>
      </body>
      </html>
    `;
  }
}

// Add error handling for service initialization
let emailServiceInstance;
try {
  emailServiceInstance = new EmailService();
} catch (error) {
  console.error('❌ Critical error initializing email service:', error.message);
  // Create a fallback service in demo mode
  emailServiceInstance = {
    isConfigured: false,
    transporter: {
      sendMail: (mailOptions) => {
        console.log('📧 DEMO EMAIL (service error fallback):', {
          to: mailOptions.to,
          subject: mailOptions.subject,
          time: new Date().toISOString()
        });
        return Promise.resolve({ messageId: 'demo-fallback-message-id' });
      },
      verify: () => Promise.resolve(true)
    },
    sendNewInquiryNotification: async (inquiry, adminEmails = []) => {
      console.log('📧 Demo mode: New inquiry notification (service error fallback)');
      return { messageId: 'demo-inquiry-fallback' };
    },
    sendStudentEmailVerification: async (student, verifyUrl) => {
      console.log('📧 Demo mode: Student verification email (service error fallback)');
      return { messageId: 'demo-verification-fallback' };
    },
    sendNewApplicationNotification: async (application, adminEmails = []) => {
      console.log('📧 Demo mode: New application notification (service error fallback)');
      return { messageId: 'demo-application-fallback' };
    },
    sendApplicationStatusUpdate: async (application, studentEmail) => {
      console.log('📧 Demo mode: Application status update (service error fallback)');
      return { messageId: 'demo-status-fallback' };
    }
  };
}

module.exports = emailServiceInstance;