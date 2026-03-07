import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  IconButton,
  Chip,
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { RoleBasedAccess } from '../components/Auth/RoleBasedAccess';
import { dataStore } from '../store/dataStore';
import type { User } from '../store/dataStore';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { format } from 'date-fns';

interface Resident {
  _id: string;
  name: string;
  email: string;
  phone: string;
  roomNumber: string;
  roomData?: {
    _id: string;
    roomNumber: string;
    capacity: number;
    currentOccupancy: number;
    rentPerPerson: number;
  };
  joinDate: Date;
  lastPayment: Date | null;
  status: 'Active' | 'Inactive';
}

interface Room {
  _id: string;
  roomNumber: string;
  capacity: number;
  currentOccupancy: number;
  rentPerPerson: number;
  status: string;
  availableSpots?: number;
}

const Residents: React.FC = () => {
  const { isOwner } = useAuth();
  const [residents, setResidents] = useState<Resident[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editingResident, setEditingResident] = useState<Resident | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    roomNumber: '',
    status: 'Active' as 'Active' | 'Inactive',
  });
  
  const [formErrors, setFormErrors] = useState({
    name: '',
    email: '',
    phone: '',
    roomNumber: '',
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Initial load
    fetchResidents();
    fetchRooms();
    
    // Set up interval for real-time updates (every 10 seconds to reduce performance impact)
    const updateInterval = setInterval(() => {
      console.log('🔄 Auto-refresh triggered - fetching residents and rooms...');
      fetchResidents();
      fetchRooms();
    }, 10000); // Increased to 10 seconds
    
    // Also listen for storage changes (for cross-tab updates)
    const handleStorageChange = () => {
      console.log('📦 Storage change detected - refreshing data...');
      fetchResidents();
      fetchRooms();
    };
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      clearInterval(updateInterval);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Function to manually trigger refresh
  const forceRefresh = () => {
    setRefreshTrigger(refreshTrigger + 1);
  };

  const handleOpen = (resident?: Resident) => {
    if (resident) {
      setEditingResident(resident);
      setFormData({
        name: resident.name,
        email: resident.email,
        phone: resident.phone,
        roomNumber: resident.roomNumber,
        status: resident.status,
      });
    } else {
      setEditingResident(null);
      setFormData({
        name: '',
        email: '',
        phone: '',
        roomNumber: '',
        status: 'Active' as 'Active' | 'Inactive',
      });
    }
    setOpen(true);
  };

  const handleRoomChange = (roomNumber: string) => {
    setFormData(prev => ({ ...prev, roomNumber }));
    if (formErrors.roomNumber) {
      setFormErrors(prev => ({ ...prev, roomNumber: '' }));
    }
  };

  const validateForm = () => {
    const errors = {
      name: '',
      email: '',
      phone: '',
      roomNumber: '',
    };
    
    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    }
    
    if (!formData.phone.trim()) {
      errors.phone = 'Phone is required';
    }
    
    if (!formData.roomNumber.trim()) {
      errors.roomNumber = 'Room selection is required';
    }
    
    setFormErrors(errors);
    return !Object.values(errors).some(error => error !== '');
  };

  const fetchResidents = async () => {
    try {
      setLoading(true);
      console.log('🔄 fetchResidents called - starting data fetch...');
      
      // Load residents from data store
      const allUsers = dataStore.getAllUsers();
      const allResidents = dataStore.getResidents();
      console.log('🔍 All users in data store:', allUsers);
      console.log('👥 Filtered residents (role=resident, isActive=true):', allResidents);
      console.log('👥 Users with resident role:', allUsers.filter(u => u.role === 'resident'));
      console.log('✅ Active users:', allUsers.filter(u => u.isActive));
      
      // Check for data consistency - find users who should be residents but aren't showing up
      const residentRoleUsers = allUsers.filter(u => u.role === 'resident');
      const inactiveResidents = residentRoleUsers.filter(u => !u.isActive);
      console.log('😴 Inactive residents (should these be active?):', inactiveResidents);
      
      // If there are inactive residents with room assignments, they might need to be activated
      if (inactiveResidents.length > 0) {
        console.log('🔧 Found inactive residents with room assignments - checking if they should be active');
        inactiveResidents.forEach(user => {
          if (user.roomNumber) {
            console.log(`🔔 User ${user.name} (${user.email}) has room ${user.roomNumber} but is inactive`);
            // Automatically activate residents who have room assignments
            dataStore.updateUser(user.id, { isActive: true });
            console.log(`✅ Activated user ${user.name}`);
          }
        });
        
        // Refresh the residents list after activation
        const updatedResidents = dataStore.getResidents();
        console.log('🔄 Updated residents after activation:', updatedResidents);
      }
      
      // Load rooms from data store to get room details
      let allRooms = dataStore.getAllRooms();
      console.log('🏠 All rooms in data store:', allRooms);
      
      // Check room occupancy consistency and fix it
      const totalOccupancyFromRooms = allRooms.reduce((sum, room) => sum + room.currentOccupancy, 0);
      const totalResidentsCount = allResidents.length;
      console.log(`📊 Room occupancy total: ${totalOccupancyFromRooms}, Resident count: ${totalResidentsCount}`);
      
      if (totalOccupancyFromRooms !== totalResidentsCount) {
        console.warn('⚠️ DATA INCONSISTENCY: Room occupancy does not match resident count!');
        console.warn('🔧 Fixing room occupancy based on actual residents...');
        
        // Fix room occupancy based on actual residents
        allRooms.forEach(room => {
          const residentsInRoom = allResidents.filter(r => r.roomNumber === room.roomNumber);
          const actualOccupancy = residentsInRoom.length;
          
          if (room.currentOccupancy !== actualOccupancy) {
            console.log(`🔄 Updating room ${room.roomNumber}: occupancy ${room.currentOccupancy} -> ${actualOccupancy}`);
            dataStore.updateRoom(room.id, {
              currentOccupancy: actualOccupancy,
              status: actualOccupancy >= room.capacity ? 'occupied' : 'available'
            });
          }
        });
        
        // Refresh rooms data after fixing
        allRooms = dataStore.getAllRooms();
        console.log('✅ Updated rooms after fixing occupancy:', allRooms);
        
        // Verify the fix
        const newTotalOccupancy = allRooms.reduce((sum, room) => sum + room.currentOccupancy, 0);
        const newResidentsCount = dataStore.getResidents().length;
        
        if (newTotalOccupancy === newResidentsCount) {
          console.log('✅ DATA CONSISTENCY FIXED: Room occupancy now matches resident count!');
          console.log(`✅ Final verification - Room occupancy: ${newTotalOccupancy}, Resident count: ${newResidentsCount}`);
        } else {
          console.warn('⚠️ Data consistency issue persists after fixing attempt');
        }
        
        // Force refresh of residents data after fixing
        const finalResidents = dataStore.getResidents();
        const finalRooms = dataStore.getAllRooms();
        console.log('🔄 Final residents after all fixes:', finalResidents);
        console.log('🏠 Final rooms after all fixes:', finalRooms);
        
        // Update state with the final corrected data
        const finalTransformedResidents = finalResidents.map(resident => {
          const room = finalRooms.find(r => r.roomNumber === resident.roomNumber);
          return {
            _id: resident.id,
            name: resident.name,
            email: resident.email,
            phone: resident.phone,
            roomNumber: resident.roomNumber || 'Not Assigned',
            roomData: room ? {
              _id: room.id,
              roomNumber: room.roomNumber,
              capacity: room.capacity,
              currentOccupancy: room.currentOccupancy,
              rentPerPerson: room.rentPerPerson,
            } : undefined,
            joinDate: resident.createdAt,
            lastPayment: null,
            balance: 0,
            status: resident.isActive ? 'Active' as 'Active' | 'Inactive' : 'Inactive' as 'Active' | 'Inactive',
          };
        });
        
        console.log('🔄 Setting residents state with:', finalTransformedResidents);
        setResidents(finalTransformedResidents);
        setRooms(finalRooms.map(room => ({
          _id: room.id,
          roomNumber: room.roomNumber,
          capacity: room.capacity,
          currentOccupancy: room.currentOccupancy,
          rentPerPerson: room.rentPerPerson,
          status: room.status,
          availableSpots: room.capacity - room.currentOccupancy,
        })));
      } else {
        console.log('✅ Data consistency check passed: Room occupancy matches resident count');
      }
      
      // Transform to match Resident interface
      const transformedResidents = allResidents.map(resident => {
        const room = allRooms.find(r => r.roomNumber === resident.roomNumber);
        return {
          _id: resident.id,
          name: resident.name,
          email: resident.email,
          phone: resident.phone,
          roomNumber: resident.roomNumber || 'Not Assigned',
          roomData: room ? {
            _id: room.id,
            roomNumber: room.roomNumber,
            capacity: room.capacity,
            currentOccupancy: room.currentOccupancy,
            rentPerPerson: room.rentPerPerson,
          } : undefined,
          joinDate: resident.createdAt,
          lastPayment: null,
          balance: 0,
          status: resident.isActive ? 'Active' as 'Active' | 'Inactive' : 'Inactive' as 'Active' | 'Inactive',
        };
      });
      
      console.log('🔄 Setting residents state:', transformedResidents);
      setResidents(transformedResidents);
      
      // Force a re-render to ensure UI updates
      setTimeout(() => {
        console.log('🔄 Triggering re-render after state update...');
        forceRefresh();
      }, 50);
    } catch (err: any) {
      console.error('❌ Error fetching residents:', err);
      setError('Failed to fetch residents: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const fetchRooms = async () => {
    try {
      // Load rooms from data store
      const allRooms = dataStore.getAllRooms();
      console.log('Loading rooms from data store:', allRooms);
      
      // Transform to match Room interface
      const transformedRooms = allRooms.map(room => ({
        _id: room.id,
        roomNumber: room.roomNumber,
        capacity: room.capacity,
        currentOccupancy: room.currentOccupancy,
        rentPerPerson: room.rentPerPerson,
        status: room.status,
        availableSpots: room.capacity - room.currentOccupancy,
      }));
      
      setRooms(transformedRooms);
    } catch (err: any) {
      console.error('Error fetching rooms:', err);
      setError('Failed to fetch rooms: ' + (err.message || 'Unknown error'));
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this resident?')) {
      try {
        const resident = residents.find(r => r._id === id);
        if (resident && resident.roomNumber) {
          // Update room occupancy when resident is deleted
          const room = dataStore.getRoomByNumber(resident.roomNumber);
          if (room) {
            const newOccupancy = Math.max(0, room.currentOccupancy - 1);
            dataStore.updateRoom(room.id, {
              currentOccupancy: newOccupancy,
              status: newOccupancy >= room.capacity ? 'occupied' : 'available'
            });
          }
        }
        
        dataStore.updateUser(id, { isActive: false });
        fetchResidents();
        fetchRooms(); // Refresh rooms data
      } catch (err: any) {
        setError(err.message || 'Failed to delete resident');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const columns: GridColDef[] = [
    { 
      field: 'name', 
      headerName: 'Name', 
      width: 150 
    },
    { 
      field: 'email', 
      headerName: 'Email', 
      width: 200 
    },
    { 
      field: 'phone', 
      headerName: 'Phone', 
      width: 120 
    },
    { 
      field: 'roomNumber', 
      headerName: 'Room Number', 
      width: 100,
      valueGetter: (params: any) => params.row.roomNumber || 'N/A'
    },
    { 
      field: 'joinDate', 
      headerName: 'Check-in Date', 
      width: 130,
      valueFormatter: (params: any) => format(new Date(params.value), 'MMM dd, yyyy')
    },
    { 
      field: 'status', 
      headerName: 'Status', 
      width: 100,
      renderCell: (params: any) => (
        <Chip 
          label={params.value} 
          color={params.value === 'Active' ? 'success' : 'default'}
          size="small"
        />
      )
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 100,
      getActions: (params: any) => [
        <GridActionsCellItem
          icon={<EditIcon />}
          label="Edit"
          onClick={() => handleOpen(params.row)}
        />,
        <GridActionsCellItem
          icon={<DeleteIcon />}
          label="Delete"
          onClick={() => handleDelete(params.row._id)}
        />,
      ],
    },
  ];

  const handleClose = () => {
    setOpen(false);
    setEditingResident(null);
    setIsSubmitting(false);
    setFormErrors({
      name: '',
      email: '',
      phone: '',
      roomNumber: '',
    });
  };

  const handleSubmit = async () => {
    if (validateForm()) {
      setIsSubmitting(true);
      setError(null);
      try {
        if (editingResident) {
          // Update resident
          const oldRoomNumber = editingResident.roomNumber;
          const newRoomNumber = formData.roomNumber;
          if (oldRoomNumber !== newRoomNumber) {
            // Decrease occupancy of old room
            if (oldRoomNumber) {
              const oldRoom = dataStore.getRoomByNumber(oldRoomNumber);
              if (oldRoom) {
                const newOccupancy = Math.max(0, oldRoom.currentOccupancy - 1);
                dataStore.updateRoom(oldRoom.id, {
                  currentOccupancy: newOccupancy,
                  status: newOccupancy >= oldRoom.capacity ? 'occupied' : 'available'
                });
              }
            }
            
            // Increase occupancy of new room
            if (newRoomNumber) {
              const newRoom = dataStore.getRoomByNumber(newRoomNumber);
              if (newRoom) {
                const newOccupancy = newRoom.currentOccupancy + 1;
                dataStore.updateRoom(newRoom.id, {
                  currentOccupancy: newOccupancy,
                  status: newOccupancy >= newRoom.capacity ? 'occupied' : 'available'
                });
              }
            }
          }
          
          // Update resident data
          dataStore.updateUser(editingResident._id, {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            roomNumber: formData.roomNumber,
            role: 'resident',
            isActive: formData.status === 'Active',
          });
        } else {
          // Add new resident
          dataStore.addUser({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            role: 'resident',
            roomNumber: formData.roomNumber,
            isActive: formData.status === 'Active',
          });
          
          // Update room occupancy for new resident
          if (formData.roomNumber) {
            const newRoom = dataStore.getRoomByNumber(formData.roomNumber);
            if (newRoom) {
              const newOccupancy = newRoom.currentOccupancy + 1;
              dataStore.updateRoom(newRoom.id, {
                currentOccupancy: newOccupancy,
                status: newOccupancy >= newRoom.capacity ? 'occupied' : 'available'
              });
            }
          }
        }
        
        // Refresh data
        fetchResidents();
        fetchRooms();
        handleClose();
      } catch (err: any) {
        console.error('❌ Error in handleSubmit:', err);
        setError(err.message || 'Failed to submit form');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <RoleBasedAccess ownerOnly={true}>
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4">Residents</Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpen()}
          >
            Add Resident
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Box sx={{ height: 600, width: '100%' }}>
          <DataGrid
            rows={residents}
            columns={columns}
            getRowId={(row) => row._id}
            pageSizeOptions={[5, 10, 25]}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 10 },
              },
            }}
          />
        </Box>

        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
          <DialogTitle>
            {editingResident ? 'Edit Resident' : 'Add New Resident'}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 1 }}>
              <TextField
                fullWidth
                label="Name"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  if (formErrors.name) {
                    setFormErrors(prev => ({ ...prev, name: '' }));
                  }
                }}
                margin="normal"
                required
                error={!!formErrors.name}
                helperText={formErrors.name}
              />
              <TextField
                fullWidth
                label="Email (Optional)"
                type="email"
                value={formData.email}
                onChange={(e) => {
                  setFormData({ ...formData, email: e.target.value });
                  if (formErrors.email) {
                    setFormErrors(prev => ({ ...prev, email: '' }));
                  }
                }}
                margin="normal"
                error={!!formErrors.email}
                helperText={formErrors.email || "Email is optional for privacy"}
              />
              <TextField
                fullWidth
                label="Phone"
                value={formData.phone}
                onChange={(e) => {
                  setFormData({ ...formData, phone: e.target.value });
                  if (formErrors.phone) {
                    setFormErrors(prev => ({ ...prev, phone: '' }));
                  }
                }}
                margin="normal"
                required
                error={!!formErrors.phone}
                helperText={formErrors.phone}
                placeholder="Enter 10-digit phone number"
              />
              <FormControl fullWidth margin="normal" required error={!!formErrors.roomNumber}>
                <InputLabel>Room</InputLabel>
                <Select
                  value={formData.roomNumber}
                  onChange={(e) => handleRoomChange(e.target.value)}
                  label="Room"
                >
                  {rooms
                    .filter(room => room.status === 'Available' || room.currentOccupancy < room.capacity)
                    .map((room) => {
                      const availableSpots = room.capacity - room.currentOccupancy;
                      const isRoomFull = availableSpots <= 0;
                      
                      return (
                        <MenuItem 
                          key={room._id} 
                          value={room.roomNumber}
                          disabled={isRoomFull}
                        >
                          {room.roomNumber} - ₹{room.rentPerPerson}/month 
                          ({availableSpots} spot{availableSpots !== 1 ? 's' : ''} available)
                          {isRoomFull && ' - FULL'}
                        </MenuItem>
                      );
                    })}
                </Select>
                {formErrors.roomNumber && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                    {formErrors.roomNumber}
                  </Typography>
                )}
              </FormControl>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit} 
              variant="contained"
              disabled={isSubmitting}
              startIcon={isSubmitting ? <CircularProgress size={20} /> : null}
            >
              {isSubmitting 
                ? (editingResident ? 'Updating...' : 'Adding...') 
                : (editingResident ? 'Update' : 'Add')
              }
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </RoleBasedAccess>
  );
};

export default Residents;
