const express = require('express');
const router = express.Router();
const { residents, rooms, payments } = require('../data/sampleData');
const { body, validationResult } = require('express-validator');

// Get all residents
router.get('/', async (req, res) => {
  try {
    const residentsWithRoomData = residents.map(resident => {
      const room = rooms.find(r => r.roomNumber === resident.roomNumber);
      return {
        ...resident,
        roomData: room ? {
          _id: room._id,
          roomNumber: room.roomNumber,
          capacity: room.capacity,
          currentOccupancy: room.currentOccupancy
        } : null
      };
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.json(residentsWithRoomData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get resident by ID
router.get('/:id', async (req, res) => {
  try {
    const resident = residents.find(r => r._id === req.params.id);
    
    if (!resident) {
      return res.status(404).json({ message: 'Resident not found' });
    }
    
    const room = rooms.find(r => r.roomNumber === resident.roomNumber);
    const residentWithRoomData = {
      ...resident,
      roomData: room ? {
        _id: room._id,
        roomNumber: room.roomNumber,
        capacity: room.capacity,
        currentOccupancy: room.currentOccupancy
      } : null
    };
    
    res.json(residentWithRoomData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new resident (demo - returns existing data)
router.post('/', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('phone').notEmpty().withMessage('Phone is required'),
  body('roomNumber').notEmpty().withMessage('Room number is required'),
  body('rentAmount').isNumeric().withMessage('Rent amount must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // For demo purposes, return first resident with updated data
    const newResident = {
      ...residents[0],
      ...req.body,
      _id: Date.now().toString(),
      checkInDate: new Date(),
      status: 'Active',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const room = rooms.find(r => r.roomNumber === req.body.roomNumber);
    const residentWithRoomData = {
      ...newResident,
      roomData: room ? {
        _id: room._id,
        roomNumber: room.roomNumber,
        capacity: room.capacity,
        currentOccupancy: room.currentOccupancy
      } : null
    };

    res.status(201).json(residentWithRoomData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update resident (demo - returns existing data)
router.put('/:id', [
  body('name').optional().notEmpty().withMessage('Name cannot be empty'),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('phone').optional().notEmpty().withMessage('Phone cannot be empty'),
  body('rentAmount').optional().isNumeric().withMessage('Rent amount must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const resident = residents.find(r => r._id === req.params.id);
    if (!resident) {
      return res.status(404).json({ message: 'Resident not found' });
    }

    const updatedResident = {
      ...resident,
      ...req.body,
      updatedAt: new Date()
    };

    const room = rooms.find(r => r.roomNumber === updatedResident.roomNumber);
    const residentWithRoomData = {
      ...updatedResident,
      roomData: room ? {
        _id: room._id,
        roomNumber: room.roomNumber,
        capacity: room.capacity,
        currentOccupancy: room.currentOccupancy
      } : null
    };

    res.json(residentWithRoomData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete resident (demo - returns success message)
router.delete('/:id', async (req, res) => {
  try {
    const resident = residents.find(r => r._id === req.params.id);
    if (!resident) {
      return res.status(404).json({ message: 'Resident not found' });
    }

    // For demo purposes, just return success
    res.json({ message: 'Resident deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get resident's payment history
router.get('/:id/payments', async (req, res) => {
  try {
    const residentPayments = payments
      .filter(p => p.residentId === req.params.id)
      .sort((a, b) => new Date(b.dueDate) - new Date(a.dueDate));
    
    res.json(residentPayments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
