const express = require('express');
const router = express.Router();
const { residents, rooms, payments } = require('../data/sampleData');

// Get dashboard statistics
router.get('/stats', async (req, res) => {
  try {
    // Get total residents
    const totalResidents = residents.filter(r => r.status === 'Active').length;
    
    // Get room statistics
    const totalRooms = rooms.length;
    const totalCapacity = rooms.reduce((sum, room) => sum + room.capacity, 0);
    const totalOccupancy = rooms.reduce((sum, room) => sum + room.currentOccupancy, 0);
    const availableRooms = rooms.filter(room => room.status === 'Available').length;

    // Get payment statistics for current month
    const currentDate = new Date();
    const currentMonth = currentDate.toLocaleString('default', { month: 'long' });
    const currentYear = currentDate.getFullYear();

    const currentMonthPayments = payments.filter(p => p.month === currentMonth && p.year === currentYear);
    const totalAmount = currentMonthPayments.reduce((sum, p) => sum + p.amount, 0);
    const paidAmount = currentMonthPayments.filter(p => p.isPaid).reduce((sum, p) => sum + p.amount, 0);
    const totalPayments = currentMonthPayments.length;
    const paidPayments = currentMonthPayments.filter(p => p.isPaid).length;

    // Get overdue payments (current month only)
    const overduePayments = currentMonthPayments.filter(p => 
      p.dueDate < currentDate && !p.isPaid
    ).length;

    // Get recent residents (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentResidents = residents.filter(r => r.checkInDate >= thirtyDaysAgo).length;

    // Get completed payments (current month only)
    const completedPayments = paidPayments;

    const occupancyRate = totalCapacity > 0 
      ? ((totalOccupancy / totalCapacity) * 100).toFixed(1)
      : 0;

    const paymentRate = totalPayments > 0 
      ? ((paidPayments / totalPayments) * 100).toFixed(1)
      : 0;

    res.json({
      totalResidents,
      totalRooms,
      availableRooms,
      totalCapacity,
      totalOccupancy,
      occupancyRate: `${occupancyRate}%`,
      currentMonthRevenue: paidAmount,
      totalMonthlyRent: totalAmount,
      paymentRate: `${paymentRate}%`,
      overduePayments,
      completedPayments,
      recentResidents
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get recent activities
router.get('/activities', async (req, res) => {
  try {
    const recentResidents = residents
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    const recentPayments = payments
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    const activities = [
      ...recentResidents.map(resident => {
        const room = rooms.find(r => r._id === resident.roomNumber) || { roomNumber: resident.roomNumber };
        return {
          type: 'resident_added',
          message: `${resident.name} checked in to Room ${room.roomNumber || resident.roomNumber}`,
          date: resident.createdAt,
          icon: 'person_add'
        };
      }),
      ...recentPayments.map(payment => {
        const resident = residents.find(r => r._id === payment.residentId) || { name: 'Unknown Resident' };
        return {
          type: 'payment_made',
          message: `${resident.name} paid ₹${payment.amount} for ${payment.month} ${payment.year}`,
          date: payment.createdAt,
          icon: 'payment',
          isPaid: payment.isPaid
        };
      })
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10);

    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get monthly revenue chart data
router.get('/revenue-chart', async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;
    
    const monthlyRevenue = payments
      .filter(p => p.year === parseInt(year) && p.isPaid)
      .reduce((acc, payment) => {
        const existing = acc.find(item => item._id === payment.month);
        if (existing) {
          existing.revenue += payment.amount;
          existing.paymentCount += 1;
        } else {
          acc.push({
            _id: payment.month,
            revenue: payment.amount,
            paymentCount: 1
          });
        }
        return acc;
      }, []);

    // Ensure all months are represented
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const chartData = months.map(month => {
      const monthData = monthlyRevenue.find(item => item._id === month);
      return {
        month,
        revenue: monthData?.revenue || 0,
        paymentCount: monthData?.paymentCount || 0
      };
    });

    res.json(chartData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
