const express = require('express');
const router = express.Router();
const { EmailService, EmailTemplates } = require('../services/emailService');
const { residents, payments } = require('../data/sampleData');
const { body, validationResult } = require('express-validator');

const emailService = new EmailService();

// Send welcome email
router.post('/welcome', [
  body('residentId').notEmpty().withMessage('Resident ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { residentId } = req.body;
    const resident = residents.find(r => r._id === residentId);

    if (!resident) {
      return res.status(404).json({ message: 'Resident not found' });
    }

    await emailService.sendWelcomeEmail(resident);

    res.json({
      message: 'Welcome email sent successfully',
      recipient: resident.email,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error sending welcome email:', error);
    res.status(500).json({ message: 'Failed to send welcome email' });
  }
});

// Send payment reminder
router.post('/payment-reminder', [
  body('residentId').notEmpty().withMessage('Resident ID is required'),
  body('paymentId').notEmpty().withMessage('Payment ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { residentId, paymentId } = req.body;
    const resident = residents.find(r => r._id === residentId);
    const payment = payments.find(p => p._id === paymentId);

    if (!resident) {
      return res.status(404).json({ message: 'Resident not found' });
    }

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    await emailService.sendPaymentReminder(resident, payment);

    res.json({
      message: 'Payment reminder sent successfully',
      recipient: resident.email,
      paymentDetails: {
        amount: payment.amount,
        dueDate: payment.dueDate,
        month: payment.month,
        year: payment.year
      },
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error sending payment reminder:', error);
    res.status(500).json({ message: 'Failed to send payment reminder' });
  }
});

// Send payment confirmation
router.post('/payment-confirmation', [
  body('residentId').notEmpty().withMessage('Resident ID is required'),
  body('paymentId').notEmpty().withMessage('Payment ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { residentId, paymentId } = req.body;
    const resident = residents.find(r => r._id === residentId);
    const payment = payments.find(p => p._id === paymentId);

    if (!resident) {
      return res.status(404).json({ message: 'Resident not found' });
    }

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    await emailService.sendPaymentConfirmation(resident, payment);

    res.json({
      message: 'Payment confirmation sent successfully',
      recipient: resident.email,
      paymentDetails: {
        amount: payment.paidAmount,
        paymentDate: payment.datePaid,
        method: payment.paymentMethod,
        month: payment.month,
        year: payment.year
      },
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error sending payment confirmation:', error);
    res.status(500).json({ message: 'Failed to send payment confirmation' });
  }
});

// Send bulk payment reminders
router.post('/bulk-payment-reminders', async (req, res) => {
  try {
    const overduePayments = payments.filter(p => 
      !p.isPaid && new Date(p.dueDate) < new Date()
    );

    const results = [];
    
    for (const payment of overduePayments) {
      const resident = residents.find(r => r._id === payment.residentId);
      if (resident) {
        try {
          await emailService.sendPaymentReminder(resident, payment);
          results.push({
            residentId: resident._id,
            residentName: resident.name,
            email: resident.email,
            status: 'sent',
            amount: payment.amount,
            dueDate: payment.dueDate
          });
        } catch (error) {
          results.push({
            residentId: resident._id,
            residentName: resident.name,
            email: resident.email,
            status: 'failed',
            error: error.message
          });
        }
      }
    }

    res.json({
      message: 'Bulk payment reminders processed',
      totalProcessed: results.length,
      successful: results.filter(r => r.status === 'sent').length,
      failed: results.filter(r => r.status === 'failed').length,
      results,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error sending bulk payment reminders:', error);
    res.status(500).json({ message: 'Failed to send bulk payment reminders' });
  }
});

// Send general announcement
router.post('/announcement', [
  body('title').notEmpty().withMessage('Title is required'),
  body('message').notEmpty().withMessage('Message is required'),
  body('priority').optional().isIn(['low', 'normal', 'high']).withMessage('Priority must be low, normal, or high')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, message, priority = 'normal' } = req.body;
    const announcement = {
      subject: title,
      title,
      message,
      priority,
      date: new Date()
    };

    await emailService.sendAnnouncement(residents, announcement);

    res.json({
      message: 'Announcement sent successfully',
      announcement: {
        title,
        message,
        priority,
        recipientsCount: residents.length
      },
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error sending announcement:', error);
    res.status(500).json({ message: 'Failed to send announcement' });
  }
});

// Get email statistics
router.get('/stats', async (req, res) => {
  try {
    const stats = emailService.getEmailStats();
    
    res.json({
      ...stats,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error getting email stats:', error);
    res.status(500).json({ message: 'Failed to get email statistics' });
  }
});

// Get email logs
router.get('/logs', async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    const logs = emailService.getEmailLogs(parseInt(limit));
    
    res.json({
      logs,
      count: logs.length,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error getting email logs:', error);
    res.status(500).json({ message: 'Failed to get email logs' });
  }
});

// Clear old email logs
router.delete('/logs', async (req, res) => {
  try {
    emailService.clearOldLogs();
    
    res.json({
      message: 'Old email logs cleared successfully',
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error clearing email logs:', error);
    res.status(500).json({ message: 'Failed to clear email logs' });
  }
});

module.exports = router;
