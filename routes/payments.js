const express = require('express');
const router = express.Router();
const { payments, residents } = require('../data/sampleData');
const { body, validationResult } = require('express-validator');

// Get all payments
router.get('/', async (req, res) => {
  try {
    const paymentsWithResidents = payments.map(payment => {
      const resident = residents.find(r => r._id === payment.residentId);
      return {
        ...payment,
        resident: resident ? {
          _id: resident._id,
          name: resident.name,
          email: resident.email,
          roomNumber: resident.roomNumber
        } : null
      };
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.json(paymentsWithResidents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get payment by ID
router.get('/:id', async (req, res) => {
  try {
    const payment = payments.find(p => p._id === req.params.id);
    
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    const resident = residents.find(r => r._id === payment.residentId);
    const paymentWithResident = {
      ...payment,
      resident: resident ? {
        _id: resident._id,
        name: resident.name,
        email: resident.email,
        roomNumber: resident.roomNumber
      } : null
    };
    
    res.json(paymentWithResident);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get payments by month and year
router.get('/by-month/:month/:year', async (req, res) => {
  try {
    const { month, year } = req.params;
    
    const monthPayments = payments.filter(p => p.month === month && parseInt(p.year) === parseInt(year));
    const paymentsWithResidents = monthPayments.map(payment => {
      const resident = residents.find(r => r._id === payment.residentId);
      return {
        ...payment,
        resident: resident ? {
          _id: resident._id,
          name: resident.name,
          email: resident.email,
          roomNumber: resident.roomNumber
        } : null
      };
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.json(paymentsWithResidents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new payment (demo - returns existing data)
router.post('/', [
  body('residentId').notEmpty().withMessage('Resident ID is required'),
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('month').notEmpty().withMessage('Month is required'),
  body('year').isInt().withMessage('Year must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // For demo purposes, return a new payment with provided data
    const newPayment = {
      _id: Date.now().toString(),
      ...req.body,
      paidAmount: req.body.paidAmount || 0,
      balanceAmount: req.body.amount - (req.body.paidAmount || 0),
      datePaid: req.body.isPaid ? new Date() : null,
      dueDate: req.body.dueDate || new Date(),
      isPaid: req.body.isPaid || false,
      paymentMethod: req.body.paymentMethod || null,
      notes: req.body.notes || null,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const resident = residents.find(r => r._id === req.body.residentId);
    const paymentWithResident = {
      ...newPayment,
      resident: resident ? {
        _id: resident._id,
        name: resident.name,
        email: resident.email,
        roomNumber: resident.roomNumber
      } : null
    };

    res.status(201).json(paymentWithResident);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update payment (demo - returns existing data)
router.put('/:id', [
  body('amount').optional().isNumeric().withMessage('Amount must be a number'),
  body('paidAmount').optional().isNumeric().withMessage('Paid amount must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const payment = payments.find(p => p._id === req.params.id);
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    const updatedPayment = {
      ...payment,
      ...req.body,
      balanceAmount: req.body.amount ? req.body.amount - (req.body.paidAmount || payment.paidAmount) : payment.balanceAmount,
      updatedAt: new Date()
    };

    const resident = residents.find(r => r._id === updatedPayment.residentId);
    const paymentWithResident = {
      ...updatedPayment,
      resident: resident ? {
        _id: resident._id,
        name: resident.name,
        email: resident.email,
        roomNumber: resident.roomNumber
      } : null
    };

    res.json(paymentWithResident);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Bulk update payment status (demo)
router.put('/bulk-update', [
  body('paymentIds').isArray().withMessage('Payment IDs must be an array'),
  body('isPaid').isBoolean().withMessage('isPaid must be a boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { paymentIds, isPaid } = req.body;
    
    // For demo purposes, just return success
    res.json({ 
      message: `${paymentIds.length} payments updated successfully`,
      updatedCount: paymentIds.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete payment (demo - returns success message)
router.delete('/:id', async (req, res) => {
  try {
    const payment = payments.find(p => p._id === req.params.id);
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    // For demo purposes, just return success
    res.json({ message: 'Payment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get current month payments
router.get('/current-month', async (req, res) => {
  try {
    const currentDate = new Date();
    const currentMonth = currentDate.toLocaleString('default', { month: 'long' });
    const currentYear = currentDate.getFullYear();

    const currentMonthPayments = payments.filter(p => p.month === currentMonth && p.year === currentYear);
    const paymentsWithResidents = currentMonthPayments.map(payment => {
      const resident = residents.find(r => r._id === payment.residentId);
      return {
        ...payment,
        resident: resident ? {
          _id: resident._id,
          name: resident.name,
          email: resident.email,
          roomNumber: resident.roomNumber
        } : null
      };
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.json(paymentsWithResidents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get overdue payments
router.get('/overdue/list', async (req, res) => {
  try {
    const currentDate = new Date();
    
    const overduePayments = payments.filter(p => p.dueDate < currentDate && !p.isPaid);
    const paymentsWithResidents = overduePayments.map(payment => {
      const resident = residents.find(r => r._id === payment.residentId);
      return {
        ...payment,
        resident: resident ? {
          _id: resident._id,
          name: resident.name,
          email: resident.email,
          roomNumber: resident.roomNumber
        } : null
      };
    }).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
    
    res.json(paymentsWithResidents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get payment statistics
router.get('/stats/summary', async (req, res) => {
  try {
    const currentDate = new Date();
    const currentMonth = currentDate.toLocaleString('default', { month: 'long' });
    const currentYear = currentDate.getFullYear();

    const currentMonthPayments = payments.filter(p => p.month === currentMonth && p.year === currentYear);
    const totalAmount = currentMonthPayments.reduce((sum, p) => sum + p.amount, 0);
    const paidAmount = currentMonthPayments.filter(p => p.isPaid).reduce((sum, p) => sum + p.amount, 0);
    const totalPayments = currentMonthPayments.length;
    const paidPayments = currentMonthPayments.filter(p => p.isPaid).length;
    const overduePayments = currentMonthPayments.filter(p => p.dueDate < currentDate && !p.isPaid).length;

    const paymentRate = totalPayments > 0 
      ? ((paidPayments / totalPayments) * 100).toFixed(1)
      : 0;

    res.json({
      totalAmount,
      paidAmount,
      balanceAmount: totalAmount - paidAmount,
      totalPayments,
      paidPayments,
      unpaidPayments: totalPayments - paidPayments,
      overduePayments,
      paymentRate: `${paymentRate}%`
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
