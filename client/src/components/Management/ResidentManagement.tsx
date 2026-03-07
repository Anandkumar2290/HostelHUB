import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  PersonAdd as PersonAddIcon,
  ContentCopy as CopyIcon,
  Delete as DeleteIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Room as RoomIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { dataStore } from '../../store/dataStore';
import type { Invitation } from '../../store/dataStore';

interface ResidentManagementProps {
  onResidentAdded?: (resident: Invitation) => void;
}

export const ResidentManagement: React.FC<ResidentManagementProps> = ({ onResidentAdded }) => {
  const { user, isOwner } = useAuth();
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    roomNumber: '',
  });
  
  // Dialog state
  const [addDialogOpen, setAddDialogOpen] = useState(false);

  // Mock rooms data
  const availableRooms = ['A101', 'A102', 'B201', 'B202', 'C301'];

  useEffect(() => {
    if (isOwner()) {
      loadInvitations();
    }
  }, [isOwner]);

  const loadInvitations = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Loading invitations from data store...');
      
      // Load invitations from data store
      const allInvitations = dataStore.getAllInvitations();
      console.log('Loaded invitations:', allInvitations);
      setInvitations(allInvitations);
    } catch (err: any) {
      console.error('Error loading invitations:', err);
      setError('Failed to load invitations: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const generateInvitationCode = (): string => {
    return `HOSTEL-INV-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  };

  const handleAddResident = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Validate form
      if (!formData.name || !formData.email || !formData.phone) {
        setError('Please fill all required fields');
        return;
      }

      // Check if email already exists
      if (invitations.some(inv => inv.residentEmail === formData.email)) {
        setError('A resident with this email already exists');
        return;
      }

      // Create new invitation
      const invitationCode = generateInvitationCode();
      const newInvitation: Invitation = {
        id: Date.now().toString(),
        residentName: formData.name,
        residentEmail: formData.email,
        residentPhone: formData.phone,
        roomNumber: formData.roomNumber || undefined,
        invitationCode,
        status: 'pending',
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      };

      console.log('Adding invitation:', newInvitation);

      // Add invitation to data store
      const addedInvitation = dataStore.addInvitation(newInvitation);
      console.log('Added invitation:', addedInvitation);
      
      // Refresh the invitations list
      const updatedInvitations = dataStore.getAllInvitations();
      console.log('All invitations after adding:', updatedInvitations);
      setInvitations(updatedInvitations);
      
      setSuccess(`Invitation sent to ${formData.name}. Code: ${invitationCode}`);
      
      // Reset form
      setFormData({ name: '', email: '', phone: '', roomNumber: '' });
      setAddDialogOpen(false);
      
      if (onResidentAdded) {
        onResidentAdded(addedInvitation);
      }
    } catch (err: any) {
      console.error('Error adding resident:', err);
      setError('Failed to add resident: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setSuccess('Invitation code copied to clipboard');
  };

  const handleDeleteInvitation = async (id: string) => {
    try {
      // Delete from data store
      dataStore.updateInvitation(id, { status: 'expired' });
      setInvitations(invitations.filter(inv => inv.id !== id));
      setSuccess('Invitation deleted successfully');
    } catch (err: any) {
      setError('Failed to delete invitation');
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted': return <CheckCircleIcon fontSize="small" />;
      case 'pending': return <PendingIcon fontSize="small" />;
      case 'expired': return <PendingIcon fontSize="small" />;
      default: return undefined;
    }
  };

  if (!isOwner()) {
    return (
      <Alert severity="error">
        Only owners can manage resident invitations.
      </Alert>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Resident Management</Typography>
        <Button
          variant="contained"
          startIcon={<PersonAddIcon />}
          onClick={() => setAddDialogOpen(true)}
        >
          Add Resident
        </Button>
      </Box>

      {/* Stats Cards */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <Card sx={{ flex: 1 }}>
          <CardContent>
            <Typography variant="h6" color="primary">
              {invitations.filter(inv => inv.status === 'accepted').length}
            </Typography>
            <Typography variant="body2">Active Residents</Typography>
          </CardContent>
        </Card>
        <Card sx={{ flex: 1 }}>
          <CardContent>
            <Typography variant="h6" color="warning.main">
              {invitations.filter(inv => inv.status === 'pending').length}
            </Typography>
            <Typography variant="body2">Pending Invitations</Typography>
          </CardContent>
        </Card>
        <Card sx={{ flex: 1 }}>
          <CardContent>
            <Typography variant="h6" color="error.main">
              {invitations.filter(inv => inv.status === 'expired').length}
            </Typography>
            <Typography variant="body2">Expired Invitations</Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Invitations Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Room</TableCell>
              <TableCell>Invitation Code</TableCell>
              <TableCell>Status</TableCell>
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
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                      {invitation.invitationCode}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={() => handleCopyCode(invitation.invitationCode)}
                    >
                      <CopyIcon />
                    </IconButton>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={invitation.status}
                    color={getStatusColor(invitation.status) as any}
                    size="small"
                    icon={getStatusIcon(invitation.status)}
                  />
                </TableCell>
                <TableCell>
                  <IconButton
                    color="error"
                    onClick={() => handleDeleteInvitation(invitation.id)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add Resident Dialog */}
      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Resident</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              label="Full Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              margin="normal"
              required
            />
            <FormControl fullWidth margin="normal">
              <InputLabel>Room Number (Optional)</InputLabel>
              <Select
                value={formData.roomNumber}
                onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                label="Room Number (Optional)"
              >
                <MenuItem value="">No Room Assigned</MenuItem>
                {availableRooms.map((room) => (
                  <MenuItem key={room} value={room}>
                    {room}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAddResident} variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={20} /> : 'Send Invitation'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Alerts */}
      {error && (
        <Alert severity="error" sx={{ mt: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mt: 2 }} onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}
    </Box>
  );
};
