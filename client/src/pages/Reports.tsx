import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  Button,
} from '@mui/material';
import { Payments as PaymentIcon, Hotel as HotelIcon } from '@mui/icons-material';
import { dataStore } from '../store/dataStore';
import { useAuth } from '../contexts/AuthContext';
import { RoleBasedAccess } from '../components/Auth/RoleBasedAccess';

interface PaymentStats {
  totalAmount: number;
  paidAmount: number;
  unpaidAmount: number;
  totalPayments: number;
  paidPayments: number;
  unpaidPayments: number;
  paymentRate: string;
}

interface RoomStats {
  totalRooms: number;
  occupiedRooms: number;
  availableRooms: number;
  maintenanceRooms: number;
  totalCapacity: number;
  totalOccupancy: number;
  occupancyRate: string;
}

const Reports: React.FC = () => {
  const { isOwner } = useAuth();
  const [paymentStats, setPaymentStats] = useState<PaymentStats | null>(null);
  const [roomStats, setRoomStats] = useState<RoomStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toLocaleString('default', { month: 'long' }));
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchReportData();
  }, [selectedMonth, selectedYear]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get real data from dataStore
      const allPayments = dataStore.getAllPayments();
      const allRooms = dataStore.getAllRooms();
      const residents = dataStore.getResidents();
      
      // Calculate payment stats - include all current month payments (like dashboard)
      const currentMonth = new Date().toLocaleString('default', { month: 'long' });
      const currentYear = new Date().getFullYear();
      
      const currentMonthPayments = allPayments.filter(payment => 
        payment.month === currentMonth && 
        payment.year === currentYear
      );
      
      const totalAmount = currentMonthPayments.reduce((sum, payment) => sum + payment.amount, 0);
      const paidAmount = currentMonthPayments.reduce((sum, payment) => sum + payment.paidAmount, 0);
      const unpaidAmount = currentMonthPayments.reduce((sum, payment) => sum + payment.balanceAmount, 0);
      const totalPayments = currentMonthPayments.length;
      const paidPaymentsCount = currentMonthPayments.filter(p => p.isPaid).length;
      const unpaidPaymentsCount = currentMonthPayments.filter(p => !p.isPaid).length;
      const paymentRate = totalPayments > 0 ? ((paidPaymentsCount / totalPayments) * 100).toFixed(1) + '%' : '0%';
      
      // Calculate room stats
      const totalRooms = allRooms.length;
      const occupiedRooms = allRooms.filter(room => room.status === 'occupied').length;
      const availableRooms = allRooms.filter(room => room.status === 'available').length;
      const maintenanceRooms = allRooms.filter(room => room.status === 'maintenance').length;
      const totalCapacity = allRooms.reduce((sum, room) => sum + room.capacity, 0);
      const totalOccupancy = allRooms.reduce((sum, room) => sum + room.currentOccupancy, 0);
      const occupancyRate = totalCapacity > 0 ? ((totalOccupancy / totalCapacity) * 100).toFixed(1) + '%' : '0%';
      
      setPaymentStats({
        totalAmount,
        paidAmount,
        unpaidAmount,
        totalPayments,
        paidPayments: paidPaymentsCount,
        unpaidPayments: unpaidPaymentsCount,
        paymentRate,
      });
      
      setRoomStats({
        totalRooms,
        occupiedRooms,
        availableRooms,
        maintenanceRooms,
        totalCapacity,
        totalOccupancy,
        occupancyRate,
      });
    } catch (err: any) {
      setError('Failed to fetch report data: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <RoleBasedAccess ownerOnly={true}>
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4">Reports</Typography>
          <Box display="flex" gap={2}>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Month</InputLabel>
              <Select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                label="Month"
              >
                {months.map((month) => (
                  <MenuItem key={month} value={month}>{month}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 100 }}>
              <InputLabel>Year</InputLabel>
              <Select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                label="Year"
              >
              {years.map((year) => (
                <MenuItem key={year} value={year}>{year}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button variant="contained" onClick={fetchReportData}>
            Refresh
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Payment Statistics */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <PaymentIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">Payment Statistics</Typography>
              </Box>
              {paymentStats && (
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Total Amount
                    </Typography>
                    <Typography variant="h6">
                      ₹{paymentStats?.totalAmount?.toLocaleString() || '0'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Paid Amount
                    </Typography>
                    <Typography variant="h6" color="success.main">
                      ₹{paymentStats?.paidAmount?.toLocaleString() || '0'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Unpaid Amount
                    </Typography>
                    <Typography variant="h6" color="error.main">
                      ₹{paymentStats?.unpaidAmount?.toLocaleString() || '0'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Payment Rate
                    </Typography>
                    <Typography variant="h6">
                      {paymentStats.paymentRate}%
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Total Payments
                    </Typography>
                    <Typography variant="h6">
                      {paymentStats.totalPayments}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Paid Payments
                    </Typography>
                    <Typography variant="h6" color="success.main">
                      {paymentStats.paidPayments}
                    </Typography>
                  </Grid>
                </Grid>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Room Statistics */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <HotelIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">Room Statistics</Typography>
              </Box>
              {roomStats && (
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Total Rooms
                    </Typography>
                    <Typography variant="h6">
                      {roomStats.totalRooms}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Occupied Rooms
                    </Typography>
                    <Typography variant="h6" color="error.main">
                      {roomStats.occupiedRooms}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Available Rooms
                    </Typography>
                    <Typography variant="h6" color="success.main">
                      {roomStats.availableRooms}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Occupancy Rate
                    </Typography>
                    <Typography variant="h6">
                      {roomStats.occupancyRate}%
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Total Capacity
                    </Typography>
                    <Typography variant="h6">
                      {roomStats.totalCapacity}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Current Occupancy
                    </Typography>
                    <Typography variant="h6">
                      {roomStats.totalOccupancy}
                    </Typography>
                  </Grid>
                </Grid>
              )}
            </CardContent>
          </Card>
        </Grid>

      </Grid>
    </Box>
    </RoleBasedAccess>
  );
};

export default Reports;
