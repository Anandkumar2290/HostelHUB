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
  Alert,
  CircularProgress,
  IconButton,
  Chip,
  Card,
  CardContent,
  Grid,
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { RoleBasedAccess } from '../components/Auth/RoleBasedAccess';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Hotel as HotelIcon,
} from '@mui/icons-material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { dataStore } from '../store/dataStore';

interface Room {
  _id: string;
  roomNumber: string;
  capacity: number;
  currentOccupancy: number;
  rentPerPerson: number;
  status: 'Available' | 'Occupied' | 'Maintenance';
  availableSpots: number;
  amenities: string[];
  floor: string;
}

const Rooms: React.FC = () => {
  const { isOwner } = useAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [formData, setFormData] = useState({
    roomNumber: '',
    capacity: '',
    rentPerPerson: '',
    amenities: [] as string[],
  });
  
  const [formErrors, setFormErrors] = useState({
    roomNumber: '',
    capacity: '',
    rentPerPerson: '',
    amenities: '',
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🏠 fetchRooms called - loading from dataStore...');
      
      // Load rooms from dataStore instead of API
      const allRooms = dataStore.getAllRooms();
      console.log('🏠 Rooms loaded from dataStore:', allRooms);
      
      // Transform to match Room interface
      const transformedRooms = allRooms.map(room => ({
        _id: room.id,
        roomNumber: room.roomNumber,
        capacity: room.capacity,
        currentOccupancy: room.currentOccupancy,
        rentPerPerson: room.rentPerPerson,
        status: (room.status === 'available' ? 'Available' : 
                room.status === 'occupied' ? 'Occupied' : 'Maintenance') as 'Available' | 'Occupied' | 'Maintenance',
        availableSpots: room.capacity - room.currentOccupancy,
        amenities: room.amenities || [],
        floor: room.floor || '',
      }));
      
      console.log('🏠 Setting rooms state:', transformedRooms);
      setRooms(transformedRooms);
    } catch (err: any) {
      console.error('❌ Error fetching rooms:', err);
      setError('Failed to fetch rooms: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  // Validation functions
  const validateForm = () => {
    const errors = {
      roomNumber: '',
      capacity: '',
      rentPerPerson: '',
      amenities: '',
    };

    // Room number validation
    if (!formData.roomNumber.trim()) {
      errors.roomNumber = 'Room number is required';
    } else if (formData.roomNumber.trim().length < 1) {
      errors.roomNumber = 'Room number must be at least 1 character';
    } else {
      // Check for duplicate room numbers (only for new rooms)
      const existingRoom = rooms.find(room => 
        room.roomNumber.toLowerCase() === formData.roomNumber.toLowerCase() && 
        (!editingRoom || room._id !== editingRoom._id)
      );
      if (existingRoom) {
        errors.roomNumber = 'Room number already exists';
      }
    }

    // Capacity validation
    if (!formData.capacity || parseInt(formData.capacity) < 1) {
      errors.capacity = 'Capacity must be at least 1';
    } else if (parseInt(formData.capacity) > 10) {
      errors.capacity = 'Capacity cannot exceed 10';
    }

    // Rent validation
    if (!formData.rentPerPerson || parseInt(formData.rentPerPerson) < 1000) {
      errors.rentPerPerson = 'Rent must be at least ₹1000';
    } else if (parseInt(formData.rentPerPerson) > 50000) {
      errors.rentPerPerson = 'Rent cannot exceed ₹50000';
    }

    setFormErrors(errors);
    return !Object.values(errors).some(error => error !== '');
  };

  const handleOpen = (room?: Room) => {
    if (room) {
      setEditingRoom(room);
      setFormData({
        roomNumber: room.roomNumber,
        capacity: room.capacity.toString(),
        rentPerPerson: room.rentPerPerson.toString(),
        amenities: room.amenities || [],
      });
    } else {
      setEditingRoom(null);
      setFormData({
        roomNumber: '',
        capacity: '',
        rentPerPerson: '',
        amenities: [],
      });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingRoom(null);
    setIsSubmitting(false);
    setFormErrors({
      roomNumber: '',
      capacity: '',
      rentPerPerson: '',
      amenities: '',
    });
  };

  const handleSubmit = async () => {
    // Validate form before submission
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      if (editingRoom) {
        // Update existing room in dataStore
        dataStore.updateRoom(editingRoom._id, {
          roomNumber: formData.roomNumber,
          capacity: parseInt(formData.capacity),
          rentPerPerson: parseInt(formData.rentPerPerson),
          status: editingRoom.status === 'Available' ? 'available' : 
                  editingRoom.status === 'Occupied' ? 'occupied' : 'maintenance',
          amenities: formData.amenities,
          floor: editingRoom.floor,
        });
      } else {
        // Create new room in dataStore
        dataStore.addRoom({
          roomNumber: formData.roomNumber,
          capacity: parseInt(formData.capacity),
          rentPerPerson: parseInt(formData.rentPerPerson),
          status: 'available',
          currentOccupancy: 0,
          amenities: formData.amenities,
          floor: '1st Floor',
        });
      }
      
      fetchRooms();
      handleClose();
    } catch (err: any) {
      setError('Failed to save room: ' + (err.message || 'Unknown error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this room?')) {
      try {
        // Mark room as inactive instead of deleting (since deleteRoom method doesn't exist)
        dataStore.updateRoom(id, {
          status: 'maintenance' as any, // Mark as maintenance to hide from available rooms
        });
        
        fetchRooms();
      } catch (err: any) {
        setError('Failed to delete room: ' + (err.message || 'Unknown error'));
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Available':
        return 'success';
      case 'Occupied':
        return 'error';
      case 'Maintenance':
        return 'warning';
      default:
        return 'default';
    }
  };

  const columns: GridColDef[] = [
    { field: 'roomNumber', headerName: 'Room Number', width: 120 },
    { field: 'capacity', headerName: 'Capacity', width: 100 },
    { field: 'currentOccupancy', headerName: 'Occupied', width: 100 },
    { 
      field: 'rentPerPerson', 
      headerName: 'Rent/Person (₹)', 
      width: 130,
      valueFormatter: (params) => `₹${params.value.toLocaleString()}`
    },
    { 
      field: 'status', 
      headerName: 'Status', 
      width: 120,
      renderCell: (params) => (
        <Chip 
          label={params.value} 
          color={getStatusColor(params.value) as any}
          size="small"
        />
      )
    },
    {
      field: 'amenities',
      headerName: 'Amenities',
      width: 200,
      renderCell: (params) => (
        <Box>
          {params.value.slice(0, 2).map((amenity: string, index: number) => (
            <Chip key={index} label={amenity} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
          ))}
          {params.value.length > 2 && (
            <Chip label={`+${params.value.length - 2}`} size="small" variant="outlined" />
          )}
        </Box>
      )
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 100,
      getActions: (params) => [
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
          <Typography variant="h4">Rooms</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpen()}
        >
          Add Room
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={rooms}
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
          {editingRoom ? 'Edit Room' : 'Add New Room'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <TextField
              fullWidth
              label="Room Number"
              value={formData.roomNumber}
              onChange={(e) => {
                setFormData({ ...formData, roomNumber: e.target.value });
                if (formErrors.roomNumber) {
                  setFormErrors(prev => ({ ...prev, roomNumber: '' }));
                }
              }}
              margin="normal"
              required
              error={!!formErrors.roomNumber}
              helperText={formErrors.roomNumber}
              placeholder="e.g., 101, A-1, Room-1"
            />
            <TextField
              fullWidth
              label="Capacity"
              type="number"
              value={formData.capacity}
              onChange={(e) => {
                setFormData({ ...formData, capacity: e.target.value });
                if (formErrors.capacity) {
                  setFormErrors(prev => ({ ...prev, capacity: '' }));
                }
              }}
              margin="normal"
              required
              error={!!formErrors.capacity}
              helperText={formErrors.capacity || "Maximum number of residents"}
              inputProps={{ min: 1, max: 10 }}
            />
            <TextField
              fullWidth
              label="Rent Per Person (₹)"
              type="number"
              value={formData.rentPerPerson}
              onChange={(e) => {
                setFormData({ ...formData, rentPerPerson: e.target.value });
                if (formErrors.rentPerPerson) {
                  setFormErrors(prev => ({ ...prev, rentPerPerson: '' }));
                }
              }}
              margin="normal"
              required
              error={!!formErrors.rentPerPerson}
              helperText={formErrors.rentPerPerson || "Monthly rent amount per resident"}
              InputProps={{
                startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>,
              }}
            />
            <TextField
              fullWidth
              label="Amenities (comma-separated)"
              value={formData.amenities.join(', ')}
              onChange={(e) => {
                const amenities = e.target.value.split(',').map(item => item.trim()).filter(item => item);
                setFormData({ ...formData, amenities });
                if (formErrors.amenities) {
                  setFormErrors(prev => ({ ...prev, amenities: '' }));
                }
              }}
              margin="normal"
              error={!!formErrors.amenities}
              helperText={formErrors.amenities || "e.g., AC, WiFi, Attached Bathroom (optional)"}
              placeholder="AC, WiFi, Attached Bathroom"
            />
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
              ? (editingRoom ? 'Updating...' : 'Adding...') 
              : (editingRoom ? 'Update' : 'Add')
            }
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
    </RoleBasedAccess>
  );
};

export default Rooms;
