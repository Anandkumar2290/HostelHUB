const express = require('express');
const router = express.Router();
const { rooms, residents } = require('../data/sampleData');
const { body, validationResult } = require('express-validator');

// Get all rooms
router.get('/', async (req, res) => {
  try {
    const roomsWithResidents = rooms.map(room => {
      const roomResidents = residents.filter(r => r.roomNumber === room.roomNumber);
      return {
        ...room,
        residents: roomResidents.map(r => ({
          _id: r._id,
          name: r.name,
          email: r.email,
          phone: r.phone,
          status: r.status
        }))
      };
    }).sort((a, b) => a.roomNumber.localeCompare(b.roomNumber));
    
    res.json(roomsWithResidents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get room by ID
router.get('/:id', async (req, res) => {
  try {
    const room = rooms.find(r => r._id === req.params.id);
    
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const roomResidents = residents.filter(r => r.roomNumber === room.roomNumber);
    const roomWithResidents = {
      ...room,
      residents: roomResidents.map(r => ({
        _id: r._id,
        name: r.name,
        email: r.email,
        phone: r.phone,
        status: r.status
      }))
    };
    
    res.json(roomWithResidents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new room (demo - returns existing data)
router.post('/', [
  body('roomNumber').notEmpty().withMessage('Room number is required'),
  body('capacity').isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
  body('rentPerPerson').isNumeric().withMessage('Rent per person must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // For demo purposes, return a new room with the provided data
    const newRoom = {
      _id: Date.now().toString(),
      roomNumber: req.body.roomNumber,
      capacity: req.body.capacity,
      currentOccupancy: 0,
      rentPerPerson: req.body.rentPerPerson,
      status: 'Available',
      residents: [],
      amenities: req.body.amenities || [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    res.status(201).json(newRoom);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update room (demo - returns existing data)
router.put('/:id', [
  body('roomNumber').optional().notEmpty().withMessage('Room number cannot be empty'),
  body('capacity').optional().isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
  body('rentPerPerson').optional().isNumeric().withMessage('Rent per person must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const room = rooms.find(r => r._id === req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const updatedRoom = {
      ...room,
      ...req.body,
      updatedAt: new Date()
    };

    res.json(updatedRoom);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete room (demo - returns success message)
router.delete('/:id', async (req, res) => {
  try {
    const room = rooms.find(r => r._id === req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // For demo purposes, just return success
    res.json({ message: 'Room deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get occupancy statistics
router.get('/stats/occupancy', async (req, res) => {
  try {
    const totalRooms = rooms.length;
    const occupiedRooms = rooms.filter(r => r.status === 'Occupied').length;
    const availableRooms = rooms.filter(r => r.status === 'Available').length;
    const totalCapacity = rooms.reduce((sum, room) => sum + room.capacity, 0);
    const totalOccupancy = rooms.reduce((sum, room) => sum + room.currentOccupancy, 0);
    
    const occupancyRate = totalCapacity > 0 
      ? ((totalOccupancy / totalCapacity) * 100).toFixed(1)
      : 0;

    res.json({
      totalRooms,
      occupiedRooms,
      availableRooms,
      totalCapacity,
      totalOccupancy,
      occupancyRate: `${occupancyRate}%`
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
