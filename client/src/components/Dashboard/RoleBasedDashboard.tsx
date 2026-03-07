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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  List,
  ListItem,
  ListItemText,
  Chip,
  Avatar,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';
import {
  Apartment,
  People,
  Money,
  Assignment,
  Notifications,
  CheckCircle,
  Schedule,
  Receipt,
  Bed,
  Wifi,
  Build,
  LocalParking,
  Elevator,
  Add as AddIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { dataStore } from '../../store/dataStore';
import { UserWelcome } from '../UI/UserWelcome';
import { ResidentManagement } from '../Management/ResidentManagement';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface DashboardStats {
  totalResidents: number;
  totalRooms: number;
  availableRooms: number;
  totalCapacity: number;
  totalOccupancy: number;
  occupancyRate: string;
  currentMonthRevenue: number;
  totalMonthlyRent: number;
  paymentRate: string;
  overduePayments: number;
  completedPayments: number;
  recentResidents: number;
}

const OwnerDashboard = ({ stats, recentActivities }: { 
  stats: DashboardStats | null; 
  recentActivities: any[]; 
}) => (
  <Box>
    <Grid container spacing={3} sx={{ mb: 4 }}>
      <Grid item xs={12} sm={6} md={3}>
        <Card sx={{ height: '100%', cursor: 'pointer', '&:hover': { boxShadow: 4 } }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                <People />
              </Avatar>
              <Typography variant="h6">Manage Residents</Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              Add, edit, or remove resident information
            </Typography>
            <Typography variant="h4" color="primary" sx={{ mt: 2 }}>
              {stats?.totalResidents || 0}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Total Residents
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Card sx={{ height: '100%', cursor: 'pointer', '&:hover': { boxShadow: 4 } }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                <Apartment />
              </Avatar>
              <Typography variant="h6">Room Management</Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              Allocate rooms and track occupancy
            </Typography>
            <Typography variant="h4" color="success.main" sx={{ mt: 2 }}>
              {stats?.occupancyRate || '0%'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Occupancy Rate
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Card sx={{ height: '100%', cursor: 'pointer', '&:hover': { boxShadow: 4 } }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                <Money />
              </Avatar>
              <Typography variant="h6">Payment Tracking</Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              Monitor payments and send reminders
            </Typography>
            <Typography variant="h4" color="warning.main" sx={{ mt: 2 }}>
              ₹{stats?.currentMonthRevenue || 0}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Monthly Revenue
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Card sx={{ height: '100%', cursor: 'pointer', '&:hover': { boxShadow: 4 } }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                <Notifications />
              </Avatar>
              <Typography variant="h6">Issue Management</Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              Review and respond to resident issues
            </Typography>
            <Typography variant="h4" color="info.main" sx={{ mt: 2 }}>
              {stats?.overduePayments || 0}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Overdue Payments
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>

    <Grid container spacing={3}>
      <Grid item xs={12} md={8}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Recent Activities
            </Typography>
            <List>
              {recentActivities.length > 0 ? (
                recentActivities.map((activity, index) => (
                  <ListItem key={activity.id || index}>
                    <ListItemText
                      primary={activity.title}
                      secondary={activity.description}
                    />
                  </ListItem>
                ))
              ) : (
                <ListItem>
                  <ListItemText
                    primary="No recent activities"
                    secondary="Activities will appear here as residents make payments and report issues"
                  />
                </ListItem>
              )}
            </List>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Room Statistics
            </Typography>
            {stats && (
              <Box>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Total Rooms: <strong>{stats.totalRooms}</strong>
                </Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Available: <strong>{stats.availableRooms}</strong>
                </Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Total Capacity: <strong>{stats.totalCapacity}</strong>
                </Typography>
                <Typography variant="body2">
                  Current Occupancy: <strong>{stats.totalOccupancy}</strong>
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  </Box>
);

// Invitation Management Component
const InvitationTab = () => {
  const [invitations, setInvitations] = useState<any[]>([]);
  const [availableRooms, setAvailableRooms] = useState<any[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newInvitation, setNewInvitation] = useState({
    residentName: '',
    residentEmail: '',
    residentPhone: '',
    roomNumber: '',
  });
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const allInvitations = dataStore.getAllInvitations();
    const rooms = dataStore.getAvailableRooms();
    setInvitations(allInvitations);
    setAvailableRooms(rooms);
  };

  const generateInvitationCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const handleGenerateInvitation = async () => {
    if (!newInvitation.residentName || !newInvitation.residentEmail || !newInvitation.residentPhone) {
      alert('Please fill in all resident details');
      return;
    }

    setIsGenerating(true);
    try {
      const invitationCode = generateInvitationCode();
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // Expires in 7 days

      dataStore.addInvitation({
        residentName: newInvitation.residentName,
        residentEmail: newInvitation.residentEmail,
        residentPhone: newInvitation.residentPhone,
        roomNumber: newInvitation.roomNumber || undefined,
        invitationCode,
        status: 'pending',
        expiresAt,
      });

      // Reset form
      setNewInvitation({
        residentName: '',
        residentEmail: '',
        residentPhone: '',
        roomNumber: '',
      });
      setDialogOpen(false);
      loadData();
      
      alert(`Invitation generated successfully!\nCode: ${invitationCode}\nExpires: ${expiresAt.toLocaleDateString()}`);
    } catch (error) {
      console.error('Error generating invitation:', error);
      alert('Failed to generate invitation');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRevokeInvitation = (invitationId: string) => {
    if (window.confirm('Are you sure you want to revoke this invitation?')) {
      dataStore.updateInvitation(invitationId, { status: 'expired' });
      loadData();
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return 'success';
      case 'pending': return 'warning';
      case 'expired': return 'error';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">Invitation Management</Typography>
        <Button 
          variant="contained" 
          onClick={() => setDialogOpen(true)}
          startIcon={<AddIcon />}
        >
          Generate Invitation
        </Button>
      </Box>

      {invitations.length > 0 ? (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Resident Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Room</TableCell>
                <TableCell>Invitation Code</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Expires</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {invitations.map((invitation) => (
                <TableRow key={invitation.id}>
                  <TableCell>{invitation.residentName}</TableCell>
                  <TableCell>{invitation.residentEmail}</TableCell>
                  <TableCell>{invitation.residentPhone}</TableCell>
                  <TableCell>{invitation.roomNumber || 'Not Assigned'}</TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 'bold' }}>
                      {invitation.invitationCode}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={invitation.status} 
                      color={getStatusColor(invitation.status) as any}
                      size="small" 
                    />
                  </TableCell>
                  <TableCell>
                    {new Date(invitation.expiresAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {invitation.status === 'pending' && (
                      <Button 
                        size="small" 
                        color="error"
                        onClick={() => handleRevokeInvitation(invitation.id)}
                      >
                        Revoke
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Alert severity="info">
          <Typography variant="body2">
            No invitations found. Generate your first invitation to get started.
          </Typography>
        </Alert>
      )}

      {/* Generate Invitation Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Generate New Invitation</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              label="Resident Name"
              value={newInvitation.residentName}
              onChange={(e) => setNewInvitation({ ...newInvitation, residentName: e.target.value })}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Email Address"
              type="email"
              value={newInvitation.residentEmail}
              onChange={(e) => setNewInvitation({ ...newInvitation, residentEmail: e.target.value })}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Phone Number"
              value={newInvitation.residentPhone}
              onChange={(e) => setNewInvitation({ ...newInvitation, residentPhone: e.target.value })}
              sx={{ mb: 2 }}
            />
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Assign Room (Optional)</InputLabel>
              <Select
                value={newInvitation.roomNumber}
                onChange={(e) => setNewInvitation({ ...newInvitation, roomNumber: e.target.value })}
                label="Assign Room (Optional)"
              >
                <MenuItem value="">No Room Assignment</MenuItem>
                {availableRooms.map((room) => (
                  <MenuItem key={room.id} value={room.roomNumber}>
                    {room.roomNumber} (Capacity: {room.capacity}, Rent: ₹{room.rentPerPerson})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography variant="body2" color="text.secondary">
              Invitation will expire in 7 days. The resident can use the code to register and join the hostel.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleGenerateInvitation}
            variant="contained"
            disabled={isGenerating}
          >
            {isGenerating ? 'Generating...' : 'Generate Invitation'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
const Overview = ({ stats, recentActivities }: { 
  stats: DashboardStats | null; 
  recentActivities: any[]; 
}) => (
  <OwnerDashboard stats={stats} recentActivities={recentActivities} />
);

// Payment History Component for Residents
const PaymentHistoryTab = ({ user }: { user: any }) => {
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [roomData, setRoomData] = useState<any>(null);
  const [allPayments, setAllPayments] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      const room = user.roomNumber ? dataStore.getRoomByNumber(user.roomNumber) : null;
      const payments = dataStore.getAllPayments().filter(payment => 
        payment.residentId === user.id
      );
      
      setRoomData(room);
      setAllPayments(payments.sort((a, b) => {
        const dateA = (a as any).datePaidObj || new Date(a.datePaid);
        const dateB = (b as any).datePaidObj || new Date(b.datePaid);
        return dateB.getTime() - dateA.getTime();
      }));
    }
  }, [user]);

  const handlePayment = async () => {
    if (!paymentAmount || !paymentMethod) {
      alert('Please fill in all fields');
      return;
    }

    setIsProcessing(true);
    try {
      const currentMonth = new Date().toLocaleString('default', { month: 'long' });
      const currentYear = new Date().getFullYear();
      
      const existingPayment = dataStore.getAllPayments().find(payment => 
        payment.residentId === user.id && 
        payment.month === currentMonth && 
        payment.year === currentYear
      );

      if (existingPayment) {
        const newPaidAmount = existingPayment.paidAmount + parseFloat(paymentAmount);
        const isFullyPaid = newPaidAmount >= existingPayment.amount;
        const newBalanceAmount = isFullyPaid ? 0 : existingPayment.amount - newPaidAmount;
        
        dataStore.updatePayment(existingPayment.id, {
          paidAmount: newPaidAmount,
          balanceAmount: newBalanceAmount,
          isPaid: isFullyPaid,
          status: isFullyPaid ? 'paid' : 'pending',
          paymentMethod,
          datePaid: new Date().toISOString(),
        });
      } else {
        dataStore.addPayment({
          residentId: user.id,
          amount: roomData?.rentPerPerson || 5000,
          paidAmount: parseFloat(paymentAmount),
          balanceAmount: parseFloat(paymentAmount) >= (roomData?.rentPerPerson || 5000) ? 0 : (roomData?.rentPerPerson || 5000) - parseFloat(paymentAmount),
          dueDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toISOString(),
          datePaid: new Date().toISOString(),
          isPaid: parseFloat(paymentAmount) >= (roomData?.rentPerPerson || 5000),
          paymentMethod,
          month: currentMonth,
          year: currentYear,
          status: parseFloat(paymentAmount) >= (roomData?.rentPerPerson || 5000) ? 'paid' : 'pending',
        });
      }

      // Refresh payments list
      const updatedPayments = dataStore.getAllPayments().filter(payment => 
        payment.residentId === user.id
      );
      setAllPayments(updatedPayments.sort((a, b) => {
        const dateA = (a as any).datePaidObj || new Date(a.datePaid);
        const dateB = (b as any).datePaidObj || new Date(b.datePaid);
        return dateB.getTime() - dateA.getTime();
      }));
      
      setPaymentAmount('');
      setPaymentMethod('');
      setPaymentDialogOpen(false);
      
      alert('Payment processed successfully!');
    } catch (error) {
      console.error('Payment error:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const currentMonthPayment = allPayments.find(payment => {
    const currentMonth = new Date().toLocaleString('default', { month: 'long' });
    const currentYear = new Date().getFullYear();
    return payment.month === currentMonth && payment.year === currentYear;
  });

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        My Payment History
      </Typography>
      
      {allPayments.length > 0 ? (
        <List>
          {allPayments.map((payment, index) => (
            <ListItem key={payment.id || index} divider>
              <ListItemText
                primary={`${payment.month} ${payment.year}`}
                secondary={
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Amount: ₹{payment.amount.toLocaleString()} | 
                      Paid: ₹{payment.paidAmount.toLocaleString()} | 
                      Balance: ₹{payment.balanceAmount.toLocaleString()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Status: <Chip 
                        label={payment.isPaid ? 'Paid' : payment.status} 
                        color={payment.isPaid ? 'success' : payment.status === 'overdue' ? 'error' : 'warning'} 
                        size="small" 
                      />
                    </Typography>
                    {payment.datePaid && (
                      <Typography variant="body2" color="text.secondary">
                        Paid on: {((payment as any).datePaidObj || new Date(payment.datePaid)).toLocaleDateString()}
                      </Typography>
                    )}
                  </Box>
                }
              />
            </ListItem>
          ))}
        </List>
      ) : (
        <Alert severity="info">
          <Typography variant="body2">
            No payment records found
          </Typography>
        </Alert>
      )}
      
      {!currentMonthPayment?.isPaid && (
        <Button 
          variant="contained" 
          color="primary" 
          sx={{ mt: 2 }}
          onClick={() => setPaymentDialogOpen(true)}
        >
          Make Payment
        </Button>
      )}
      
      {/* Payment Dialog */}
      <Dialog open={paymentDialogOpen} onClose={() => setPaymentDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Make Payment</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              label="Amount (₹)"
              type="number"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              sx={{ mb: 2 }}
              inputProps={{
                min: 1,
                max: roomData?.rentPerPerson || 5000
              }}
            />
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Payment Method</InputLabel>
              <Select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                label="Payment Method"
              >
                <MenuItem value="Online Transfer">Online Transfer</MenuItem>
                <MenuItem value="Cash">Cash</MenuItem>
                <MenuItem value="UPI">UPI</MenuItem>
                <MenuItem value="Credit Card">Credit Card</MenuItem>
                <MenuItem value="Debit Card">Debit Card</MenuItem>
              </Select>
            </FormControl>
            {roomData && (
              <Typography variant="body2" color="text.secondary">
                Monthly Rent: ₹{roomData.rentPerPerson.toLocaleString()}
              </Typography>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPaymentDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handlePayment} 
            variant="contained" 
            color="primary"
            disabled={isProcessing}
          >
            {isProcessing ? 'Processing...' : 'Pay Now'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// Owner Payment Management Component
const OwnerPaymentTab = () => {
  const [allPayments, setAllPayments] = useState<any[]>([]);
  const [allResidents, setAllResidents] = useState<any[]>([]);
  const [currentMonthPayments, setCurrentMonthPayments] = useState<any[]>([]);

  useEffect(() => {
    const loadData = () => {
      const payments = dataStore.getAllPayments();
      const residents = dataStore.getResidents();
      const currentMonth = dataStore.getCurrentMonthPayments();
      
      // Sort payments by date (newest first)
      const sortedPayments = payments.sort((a, b) => {
        const dateA = (a as any).datePaidObj || new Date(a.datePaid || 0);
        const dateB = (b as any).datePaidObj || new Date(b.datePaid || 0);
        return dateB.getTime() - dateA.getTime();
      });
      
      setAllPayments(sortedPayments);
      setAllResidents(residents);
      setCurrentMonthPayments(currentMonth);
    };
    
    // Initial load
    loadData();
    
    // Set up interval for real-time updates (every 2 seconds for better responsiveness)
    const interval = setInterval(loadData, 2000);
    
    // Also listen for storage changes (for cross-tab updates)
    const handleStorageChange = () => {
      loadData();
    };
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const getResidentName = (residentId: string) => {
    const resident = allResidents.find(r => r.id === residentId);
    return resident ? resident.name : 'Unknown Resident';
  };

  const getResidentRoom = (residentId: string) => {
    const resident = allResidents.find(r => r.id === residentId);
    return resident ? resident.roomNumber : 'N/A';
  };

  const getCurrentMonthPaymentStatus = (residentId: string) => {
    const payment = currentMonthPayments.find(p => p.residentId === residentId);
    return payment || null;
  };

  // Create comprehensive payment status for all residents
  const residentsPaymentStatus = allResidents.map(resident => {
    const currentMonthPayment = getCurrentMonthPaymentStatus(resident.id);
    const room = dataStore.getRoomByNumber(resident.roomNumber || '');
    
    return {
      residentId: resident.id,
      residentName: resident.name,
      roomNumber: resident.roomNumber || 'N/A',
      monthlyRent: room?.rentPerPerson || 0,
      currentMonthPayment,
      isPaid: currentMonthPayment?.isPaid || false,
      paidAmount: currentMonthPayment?.paidAmount || 0,
      balanceAmount: currentMonthPayment?.balanceAmount || ((room?.rentPerPerson || 0) - (currentMonthPayment?.paidAmount || 0)),
      paymentMethod: currentMonthPayment?.paymentMethod || 'Not Paid',
      paymentDate: currentMonthPayment?.datePaid || null,
    };
  });

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Current Month Payment Status
      </Typography>
      
      {residentsPaymentStatus.length > 0 ? (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Resident Name</TableCell>
                <TableCell>Room</TableCell>
                <TableCell>Monthly Rent</TableCell>
                <TableCell>Paid Amount</TableCell>
                <TableCell>Balance</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Payment Method</TableCell>
                <TableCell>Date Paid</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {residentsPaymentStatus.map((resident) => (
                <TableRow key={resident.residentId}>
                  <TableCell>{resident.residentName}</TableCell>
                  <TableCell>{resident.roomNumber}</TableCell>
                  <TableCell>₹{resident.monthlyRent.toLocaleString()}</TableCell>
                  <TableCell>₹{resident.paidAmount.toLocaleString()}</TableCell>
                  <TableCell>₹{resident.balanceAmount.toLocaleString()}</TableCell>
                  <TableCell>
                    <Chip 
                      label={resident.isPaid ? 'Paid' : 'Pending'} 
                      color={resident.isPaid ? 'success' : 'warning'} 
                      size="small" 
                    />
                  </TableCell>
                  <TableCell>{resident.paymentMethod}</TableCell>
                  <TableCell>
                    {resident.paymentDate ? new Date(resident.paymentDate).toLocaleDateString() : 'Not Paid'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Alert severity="info">
          <Typography variant="body2">
            No residents found
          </Typography>
        </Alert>
      )}
    </Box>
  );
};

// Resident Dashboard Component
const ResidentDashboard = ({ user }: { user: any }) => {
  const [residentData, setResidentData] = useState<any>(null);
  const [roomData, setRoomData] = useState<any>(null);
  const [paymentData, setPaymentData] = useState<any>(null);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (user) {
      // Load resident's room and payment data
      const loadData = () => {
        const room = user.roomNumber ? dataStore.getRoomByNumber(user.roomNumber) : null;
        const currentMonth = new Date().toLocaleString('default', { month: 'long' });
        const currentYear = new Date().getFullYear();
        const payments = dataStore.getAllPayments().filter(payment => 
          payment.residentId === user.id && 
          payment.month === currentMonth && 
          payment.year === currentYear
        );
        
        setResidentData(user);
        setRoomData(room);
        setPaymentData(payments[0] || null);
      };
      
      // Initial load
      loadData();
      
      // Set up interval for real-time updates (every 5 seconds)
      const interval = setInterval(loadData, 5000);
      
      // Also listen for storage changes (for cross-tab updates)
      const handleStorageChange = () => {
        loadData();
      };
      window.addEventListener('storage', handleStorageChange);
      
      return () => {
        clearInterval(interval);
        window.removeEventListener('storage', handleStorageChange);
      };
    }
  }, [user]);

  const handlePayment = async () => {
    if (!paymentAmount || !paymentMethod) {
      alert('Please fill in all fields');
      return;
    }

    setIsProcessing(true);
    try {
      const currentMonth = new Date().toLocaleString('default', { month: 'long' });
      const currentYear = new Date().getFullYear();
      
      // Check if payment already exists for current month
      const existingPayment = dataStore.getAllPayments().find(payment => 
        payment.residentId === user.id && 
        payment.month === currentMonth && 
        payment.year === currentYear
      );

      if (existingPayment) {
        // Update existing payment
        const newPaidAmount = existingPayment.paidAmount + parseFloat(paymentAmount);
        const isFullyPaid = newPaidAmount >= existingPayment.amount;
        
        dataStore.updatePayment(existingPayment.id, {
          paidAmount: newPaidAmount,
          isPaid: isFullyPaid,
          status: isFullyPaid ? 'paid' : 'pending',
          paymentMethod,
          datePaid: new Date().toISOString(),
        });
      } else {
        // Create new payment
        dataStore.addPayment({
          residentId: user.id,
          amount: roomData?.rentPerPerson || 5000,
          paidAmount: parseFloat(paymentAmount),
          balanceAmount: parseFloat(paymentAmount) >= (roomData?.rentPerPerson || 5000) ? 0 : (roomData?.rentPerPerson || 5000) - parseFloat(paymentAmount),
          dueDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toISOString(),
          datePaid: new Date().toISOString(),
          isPaid: parseFloat(paymentAmount) >= (roomData?.rentPerPerson || 5000),
          paymentMethod,
          month: currentMonth,
          year: currentYear,
          status: parseFloat(paymentAmount) >= (roomData?.rentPerPerson || 5000) ? 'paid' : 'pending',
        });
      }

      // Reload payment data
      const updatedPayments = dataStore.getAllPayments().filter(payment => 
        payment.residentId === user.id && 
        payment.month === currentMonth && 
        payment.year === currentYear
      );
      setPaymentData(updatedPayments[0] || null);
      
      // Reset form and close dialog
      setPaymentAmount('');
      setPaymentMethod('');
      setPaymentDialogOpen(false);
      
      alert('Payment processed successfully!');
    } catch (error) {
      console.error('Payment error:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Box>
      <UserWelcome 
        userName={user?.name}
        userRole={user?.role}
        lastLogin={user?.lastLogin}
      />
      
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                My Information
              </Typography>
              {residentData && (
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ width: 64, height: 64, mr: 2 }} src={residentData.picture}>
                      {residentData.name.charAt(0).toUpperCase()}
                    </Avatar>
                    <Box>
                      <Typography variant="h5">{residentData.name}</Typography>
                      <Typography variant="body2" color="text.secondary">{residentData.email}</Typography>
                      <Typography variant="body2" color="text.secondary">{residentData.phone}</Typography>
                      <Chip label={residentData.role} color="primary" size="small" sx={{ mt: 1 }} />
                    </Box>
                  </Box>
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body2">
                      <strong>Room:</strong> {residentData.roomNumber || 'Not Assigned'}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Check-in:</strong> {residentData.createdAt ? (new Date(residentData.createdAt)).toLocaleDateString() : 'N/A'}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Status:</strong> {residentData.isActive ? 'Active' : 'Inactive'}
                    </Typography>
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                My Payment Status
              </Typography>
              {paymentData ? (
                <Box>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    <strong>Month:</strong> {paymentData.month} {paymentData.year}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    <strong>Amount:</strong> ₹{paymentData.amount.toLocaleString()}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    <strong>Paid:</strong> ₹{paymentData.paidAmount.toLocaleString()}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    <strong>Balance:</strong> ₹{paymentData.balanceAmount.toLocaleString()}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    <strong>Due Date:</strong> {new Date(paymentData.dueDate).toLocaleDateString()}
                  </Typography>
                  <Alert severity={paymentData.isPaid ? 'success' : paymentData.status === 'overdue' ? 'error' : 'warning'} sx={{ mt: 2 }}>
                    <Typography variant="body2">
                      {paymentData.isPaid ? 'Payment Completed' : paymentData.status === 'overdue' ? 'Payment Overdue' : 'Payment Pending'}
                    </Typography>
                  </Alert>
                  {!paymentData.isPaid && (
                    <Button 
                      variant="contained" 
                      color="primary" 
                      sx={{ mt: 2 }}
                      onClick={() => setPaymentDialogOpen(true)}
                    >
                      Make Payment
                    </Button>
                  )}
                </Box>
              ) : (
                <Alert severity="info">
                  <Typography variant="body2">
                    No payment records found for current month
                  </Typography>
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            My Room Details
          </Typography>
          {roomData ? (
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Box sx={{ textAlign: 'center', p: 2, border: '1px solid #e0e0e0', borderRadius: 2 }}>
                  <Bed sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
                  <Typography variant="h6">Room {roomData.roomNumber}</Typography>
                  <Typography variant="body2" color="text.secondary">Floor {roomData.floor}</Typography>
                  <Typography variant="body2" color="text.secondary">Rent: ₹{roomData.rentPerPerson}/month</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ textAlign: 'center', p: 2, border: '1px solid #e0e0e0', borderRadius: 2 }}>
                  <People sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
                  <Typography variant="h6">{roomData.currentOccupancy}/{roomData.capacity}</Typography>
                  <Typography variant="body2" color="text.secondary">Occupancy</Typography>
                  <Typography variant="body2" color="text.secondary">{roomData.availableSpots} spots available</Typography>
                </Box>
              </Grid>
            </Grid>
          ) : (
            <Alert severity="info">
              <Typography variant="body2">
                No room assigned yet
              </Typography>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Quick Actions
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Button 
                variant="outlined" 
                color="primary" 
                startIcon={<Assignment />}
                fullWidth
              >
                Report Issue
              </Button>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Button 
                variant="outlined" 
                color="secondary" 
                startIcon={<Schedule />}
                fullWidth
              >
                Request Maintenance
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      
      {/* Payment Dialog */}
      <Dialog open={paymentDialogOpen} onClose={() => setPaymentDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Make Payment</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              label="Amount (₹)"
              type="number"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              sx={{ mb: 2 }}
              inputProps={{
                min: 1,
                max: roomData?.rentPerPerson || 5000
              }}
            />
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Payment Method</InputLabel>
              <Select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                label="Payment Method"
              >
                <MenuItem value="Online Transfer">Online Transfer</MenuItem>
                <MenuItem value="Cash">Cash</MenuItem>
                <MenuItem value="UPI">UPI</MenuItem>
                <MenuItem value="Credit Card">Credit Card</MenuItem>
                <MenuItem value="Debit Card">Debit Card</MenuItem>
              </Select>
            </FormControl>
            {roomData && (
              <Typography variant="body2" color="text.secondary">
                Monthly Rent: ₹{roomData.rentPerPerson.toLocaleString()}
              </Typography>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPaymentDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handlePayment} 
            variant="contained" 
            color="primary"
            disabled={isProcessing}
          >
            {isProcessing ? 'Processing...' : 'Pay Now'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export const RoleBasedDashboard: React.FC = () => {
  const { user, isOwner, isResident } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [ownerLoading, setOwnerLoading] = useState(true);

  useEffect(() => {
    // Load real data from dataStore
    const loadStats = () => {
      try {
        const residents = dataStore.getResidents();
        const rooms = dataStore.getAllRooms();
        const payments = dataStore.getAllPayments();
        
        const totalResidents = residents.length;
        const totalRooms = rooms.length;
        const availableRooms = rooms.filter(room => room.status === 'available').length;
        const totalCapacity = rooms.reduce((sum, room) => sum + room.capacity, 0);
        const totalOccupancy = rooms.reduce((sum, room) => sum + room.currentOccupancy, 0);
        const occupancyRate = totalCapacity > 0 ? ((totalOccupancy / totalCapacity) * 100).toFixed(1) + '%' : '0%';
        
        // Calculate payment stats
        const currentMonth = new Date().toLocaleString('default', { month: 'long' });
        const currentYear = new Date().getFullYear();
        const currentMonthPayments = payments.filter(payment => 
          payment.month === currentMonth && payment.year === currentYear
        );
        
        const completedPayments = currentMonthPayments.filter(payment => payment.isPaid).length;
        const overduePayments = currentMonthPayments.filter(payment => 
          !payment.isPaid && new Date(payment.dueDate) < new Date()
        ).length;
        
        const currentMonthRevenue = currentMonthPayments
          .filter(payment => payment.isPaid)
          .reduce((sum, payment) => sum + payment.paidAmount, 0);
        
        const totalMonthlyRent = residents.reduce((sum, resident) => {
          const room = dataStore.getRoomByNumber(resident.roomNumber || '');
          return sum + (room?.rentPerPerson || 0);
        }, 0);
        
        const paymentRate = currentMonthPayments.length > 0 
          ? ((completedPayments / currentMonthPayments.length) * 100).toFixed(1) + '%'
          : '0%';
        
        const realStats: DashboardStats = {
          totalResidents,
          totalRooms,
          availableRooms,
          totalCapacity,
          totalOccupancy,
          occupancyRate,
          currentMonthRevenue,
          totalMonthlyRent,
          paymentRate,
          overduePayments,
          completedPayments,
          recentResidents: residents.filter(r => {
            const daysSinceCreation = Math.floor((new Date().getTime() - new Date(r.createdAt).getTime()) / (1000 * 60 * 60 * 24));
            return daysSinceCreation <= 7;
          }).length,
        };
        
        setStats(realStats);
        
        // Load recent activities
        const activities = dataStore.getRecentActivities(5);
        setRecentActivities(activities);
      } catch (error) {
        console.error('Error loading dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };
    
    // Initial load
    loadStats();
    
    // Set up interval for real-time updates (every 10 seconds to reduce performance impact)
    const interval = setInterval(loadStats, 10000);
    
    // Also listen for storage changes (for cross-tab updates)
    const handleStorageChange = () => {
      loadStats();
    };
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        {isOwner() ? 'Owner Dashboard' : 'Resident Dashboard'}
      </Typography>

      <Tabs 
        value={activeTab} 
        onChange={(event: React.SyntheticEvent, newValue: number) => {
          setActiveTab(newValue);
        }}
        sx={{ 
          borderBottom: 1, 
          borderColor: 'divider', 
          mb: 3,
          '& .MuiTabs-indicator': {
            backgroundColor: 'primary.main',
            height: 3,
          }
        }}
      >
        {isResident() ? (
          <>
            <Tab 
              label="My Room" 
              onClick={() => setActiveTab(0)}
              sx={{
                textTransform: 'none',
                fontWeight: activeTab === 0 ? 700 : 400,
                fontSize: '0.95rem',
                minHeight: 48,
                color: activeTab === 0 ? 'primary.main' : 'text.secondary',
                backgroundColor: activeTab === 0 ? 'rgba(25, 118, 210, 0.08)' : 'transparent',
                borderRadius: activeTab === 0 ? '8px 8px 0 0' : '0',
                '&:hover': {
                  color: activeTab === 0 ? 'primary.dark' : 'text.primary',
                },
              }}
            />
            <Tab 
              label="Hostel Info" 
              onClick={() => setActiveTab(1)}
              sx={{
                fontWeight: activeTab === 1 ? 700 : 400,
                color: activeTab === 1 ? 'primary.main' : 'text.secondary',
                backgroundColor: activeTab === 1 ? 'rgba(25, 118, 210, 0.08)' : 'transparent',
                borderRadius: activeTab === 1 ? '8px 8px 0 0' : '0',
              }}
            />
            <Tab 
              label="Issues" 
              onClick={() => setActiveTab(2)}
              sx={{
                fontWeight: activeTab === 2 ? 700 : 400,
                color: activeTab === 2 ? 'primary.main' : 'text.secondary',
                backgroundColor: activeTab === 2 ? 'rgba(25, 118, 210, 0.08)' : 'transparent',
                borderRadius: activeTab === 2 ? '8px 8px 0 0' : '0',
              }}
            />
            <Tab 
              label="Payments" 
              onClick={() => setActiveTab(3)}
              sx={{
                fontWeight: activeTab === 3 ? 700 : 400,
                color: activeTab === 3 ? 'primary.main' : 'text.secondary',
                backgroundColor: activeTab === 3 ? 'rgba(25, 118, 210, 0.08)' : 'transparent',
                borderRadius: activeTab === 3 ? '8px 8px 0 0' : '0',
              }}
            />
          </>
        ) : (
          <>
            <Tab 
              label="Overview" 
              onClick={() => setActiveTab(0)}
              sx={{
                fontWeight: activeTab === 0 ? 700 : 400,
                color: activeTab === 0 ? 'primary.main' : 'text.secondary',
                backgroundColor: activeTab === 0 ? 'rgba(25, 118, 210, 0.08)' : 'transparent',
                borderRadius: activeTab === 0 ? '8px 8px 0 0' : '0',
              }}
            />
            <Tab 
              label="Invitations" 
              onClick={() => setActiveTab(1)}
              sx={{
                fontWeight: activeTab === 1 ? 700 : 400,
                color: activeTab === 1 ? 'primary.main' : 'text.secondary',
                backgroundColor: activeTab === 1 ? 'rgba(25, 118, 210, 0.08)' : 'transparent',
                borderRadius: activeTab === 1 ? '8px 8px 0 0' : '0',
              }}
            />
            <Tab 
              label="Payments" 
              onClick={() => setActiveTab(3)}
              sx={{
                fontWeight: activeTab === 3 ? 700 : 400,
                color: activeTab === 3 ? 'primary.main' : 'text.secondary',
                backgroundColor: activeTab === 3 ? 'rgba(25, 118, 210, 0.08)' : 'transparent',
                borderRadius: activeTab === 3 ? '8px 8px 0 0' : '0',
              }}
            />
          </>
        )}
      </Tabs>

      <Box sx={{ 
        mt: 3,
        minHeight: 400,
        backgroundColor: 'background.paper',
        borderRadius: 2,
        p: 3,
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        {isResident() ? (
          <>
            {activeTab === 0 && <Overview stats={stats} recentActivities={recentActivities} />}
            {activeTab === 1 && <InvitationTab />}
            {activeTab === 2 && <OwnerPaymentTab />}
            {activeTab === 3 && <OwnerPaymentTab />}
          </>
        ) : (
          <>
            {activeTab === 0 && <Overview stats={stats} recentActivities={recentActivities} />}
            {activeTab === 1 && <InvitationTab />}
            {activeTab === 2 && <OwnerPaymentTab />}
            {activeTab === 3 && <OwnerPaymentTab />}
          </>
        )}
      </Box>
    </Box>
  );
};

export default RoleBasedDashboard;
