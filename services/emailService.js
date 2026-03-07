// Email Service for HostelHUB
// This is a mock implementation for demonstration purposes
// In production, you would use services like SendGrid, Nodemailer, or AWS SES

class EmailService {
  constructor() {
    this.emailQueue = [];
    this.isProcessing = false;
  }

  // Send welcome email to new resident
  async sendWelcomeEmail(resident) {
    const emailData = {
      to: resident.email,
      subject: 'Welcome to HostelHUB!',
      template: 'welcome',
      data: {
        residentName: resident.name,
        roomNumber: resident.roomNumber,
        checkInDate: resident.checkInDate,
        rentAmount: resident.rentAmount,
      },
    };

    return this.queueEmail(emailData);
  }

  // Send payment reminder
  async sendPaymentReminder(resident, payment) {
    const emailData = {
      to: resident.email,
      subject: `Payment Reminder - ${payment.month} ${payment.year}`,
      template: 'payment_reminder',
      data: {
        residentName: resident.name,
        amount: payment.amount,
        dueDate: payment.dueDate,
        month: payment.month,
        year: payment.year,
      },
    };

    return this.queueEmail(emailData);
  }

  // Send payment confirmation
  async sendPaymentConfirmation(resident, payment) {
    const emailData = {
      to: resident.email,
      subject: `Payment Confirmation - ${payment.month} ${payment.year}`,
      template: 'payment_confirmation',
      data: {
        residentName: resident.name,
        amount: payment.paidAmount,
        paymentDate: payment.datePaid,
        method: payment.paymentMethod,
        month: payment.month,
        year: payment.year,
      },
    };

    return this.queueEmail(emailData);
  }

  // Send check-out notification
  async sendCheckOutNotification(resident) {
    const emailData = {
      to: resident.email,
      subject: 'Check-out Confirmation',
      template: 'check_out',
      data: {
        residentName: resident.name,
        roomNumber: resident.roomNumber,
        checkOutDate: resident.checkOutDate,
      },
    };

    return this.queueEmail(emailData);
  }

  // Send maintenance notification
  async sendMaintenanceNotification(residents, room, maintenanceDetails) {
    const emailData = {
      to: residents.map(r => r.email),
      subject: `Maintenance Notice - Room ${room.roomNumber}`,
      template: 'maintenance',
      data: {
        roomNumber: room.roomNumber,
        maintenanceType: maintenanceDetails.type,
        scheduledDate: maintenanceDetails.scheduledDate,
        duration: maintenanceDetails.duration,
        description: maintenanceDetails.description,
      },
    };

    return this.queueEmail(emailData);
  }

  // Send general announcement
  async sendAnnouncement(residents, announcement) {
    const emailData = {
      to: residents.map(r => r.email),
      subject: announcement.subject,
      template: 'announcement',
      data: {
        title: announcement.title,
        message: announcement.message,
        priority: announcement.priority || 'normal',
        date: announcement.date,
      },
    };

    return this.queueEmail(emailData);
  }

  // Queue email for processing
  queueEmail(emailData) {
    return new Promise((resolve, reject) => {
      const email = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        ...emailData,
        status: 'queued',
        createdAt: new Date(),
        attempts: 0,
        maxAttempts: 3,
      };

      this.emailQueue.push(email);
      
      // Simulate email sending
      setTimeout(() => {
        this.processEmail(email)
          .then(resolve)
          .catch(reject);
      }, 1000);
    });
  }

  // Process individual email
  async processEmail(email) {
    try {
      console.log(`📧 Sending email to: ${Array.isArray(email.to) ? email.to.join(', ') : email.to}`);
      console.log(`📋 Subject: ${email.subject}`);
      console.log(`📝 Template: ${email.template}`);
      
      // Simulate email sending delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate success (90% success rate)
      if (Math.random() > 0.1) {
        email.status = 'sent';
        email.sentAt = new Date();
        console.log(`✅ Email sent successfully to ${email.to}`);
        return { success: true, emailId: email.id };
      } else {
        throw new Error('Simulated email sending failure');
      }
    } catch (error) {
      email.attempts++;
      email.status = 'failed';
      email.error = error.message;
      
      console.log(`❌ Email failed to send to ${email.to}: ${error.message}`);
      
      // Retry logic
      if (email.attempts < email.maxAttempts) {
        console.log(`🔄 Retrying email to ${email.to} (Attempt ${email.attempts + 1}/${email.maxAttempts})`);
        setTimeout(() => {
          this.processEmail(email);
        }, email.attempts * 5000); // Exponential backoff
      } else {
        console.log(`💀 Email permanently failed to send to ${email.to}`);
      }
      
      throw error;
    }
  }

  // Get email statistics
  getEmailStats() {
    const total = this.emailQueue.length;
    const sent = this.emailQueue.filter(e => e.status === 'sent').length;
    const failed = this.emailQueue.filter(e => e.status === 'failed').length;
    const queued = this.emailQueue.filter(e => e.status === 'queued').length;

    return {
      total,
      sent,
      failed,
      queued,
      successRate: total > 0 ? ((sent / total) * 100).toFixed(1) : 0,
    };
  }

  // Get email logs
  getEmailLogs(limit = 50) {
    return this.emailQueue
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
  }

  // Clear old email logs (older than 30 days)
  clearOldLogs() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    this.emailQueue = this.emailQueue.filter(email => 
      new Date(email.createdAt) > thirtyDaysAgo
    );
  }
}

// Email templates
const EmailTemplates = {
  welcome: (data) => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Welcome to HostelHUB</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #1976d2; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9f9f9; }
        .footer { background: #333; color: white; padding: 20px; text-align: center; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to HostelHUB!</h1>
        </div>
        <div class="content">
          <h2>Dear ${data.residentName},</h2>
          <p>Welcome to our hostel community! We're excited to have you with us.</p>
          <h3>Your Accommodation Details:</h3>
          <ul>
            <li><strong>Room Number:</strong> ${data.roomNumber}</li>
            <li><strong>Check-in Date:</strong> ${new Date(data.checkInDate).toLocaleDateString()}</li>
            <li><strong>Monthly Rent:</strong> ₹${data.rentAmount.toLocaleString()}</li>
          </ul>
          <p>Please make sure to complete all necessary formalities and familiarize yourself with our hostel rules and regulations.</p>
          <p>If you have any questions, feel free to contact our management team.</p>
          <p>Best regards,<br>HostelHUB Management Team</p>
        </div>
        <div class="footer">
          <p>&copy; 2024 HostelHUB. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  payment_reminder: (data) => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Payment Reminder</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #ff9800; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9f9f9; }
        .footer { background: #333; color: white; padding: 20px; text-align: center; font-size: 12px; }
        .highlight { background: #fff3cd; padding: 10px; border-left: 4px solid #ff9800; margin: 10px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Payment Reminder</h1>
        </div>
        <div class="content">
          <h2>Dear ${data.residentName},</h2>
          <div class="highlight">
            <p><strong>This is a friendly reminder that your rent payment is due.</strong></p>
          </div>
          <h3>Payment Details:</h3>
          <ul>
            <li><strong>Amount:</strong> ₹${data.amount.toLocaleString()}</li>
            <li><strong>Due Date:</strong> ${new Date(data.dueDate).toLocaleDateString()}</li>
            <li><strong>Month:</strong> ${data.month} ${data.year}</li>
          </ul>
          <p>Please ensure your payment is made on or before the due date to avoid any late fees.</p>
          <p>Payment methods accepted: Cash, Bank Transfer, UPI, and Card.</p>
          <p>Thank you for your prompt payment!</p>
          <p>Best regards,<br>HostelHUB Management Team</p>
        </div>
        <div class="footer">
          <p>&copy; 2024 HostelHUB. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  payment_confirmation: (data) => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Payment Confirmation</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #4caf50; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9f9f9; }
        .footer { background: #333; color: white; padding: 20px; text-align: center; font-size: 12px; }
        .success { background: #d4edda; padding: 10px; border-left: 4px solid #4caf50; margin: 10px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Payment Confirmation</h1>
        </div>
        <div class="content">
          <h2>Dear ${data.residentName},</h2>
          <div class="success">
            <p><strong>Thank you! Your payment has been received successfully.</strong></p>
          </div>
          <h3>Payment Details:</h3>
          <ul>
            <li><strong>Amount Paid:</strong> ₹${data.amount.toLocaleString()}</li>
            <li><strong>Payment Date:</strong> ${new Date(data.paymentDate).toLocaleDateString()}</li>
            <li><strong>Payment Method:</strong> ${data.method}</li>
            <li><strong>Month:</strong> ${data.month} ${data.year}</li>
          </ul>
          <p>Your payment has been processed and your account is updated.</p>
          <p>Please keep this email for your records.</p>
          <p>Best regards,<br>HostelHUB Management Team</p>
        </div>
        <div class="footer">
          <p>&copy; 2024 HostelHUB. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `,
};

module.exports = {
  EmailService,
  EmailTemplates,
};
