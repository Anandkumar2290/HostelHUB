import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Avatar,
  Typography,
  IconButton,
  Alert,
  CircularProgress,
  Divider,
} from '@mui/material';
import {
  PhotoCamera as PhotoCameraIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

interface ProfileDialogProps {
  open: boolean;
  onClose: () => void;
}

const ProfileDialog: React.FC<ProfileDialogProps> = ({ open, onClose }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [profilePicture, setProfilePicture] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user && open) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setProfilePicture(user.picture || '');
      setError('');
      setSuccess('');
    }
  }, [user, open]);

  const handleInputChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
    if (error) setError('');
  };

  const handleProfilePictureChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // In production, you would upload this to a server
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfilePicture(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Name is required');
      return false;
    }
    
    if (!formData.email.trim()) {
      setError('Email is required');
      return false;
    }
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }

    if (formData.newPassword) {
      if (!formData.currentPassword) {
        setError('Current password is required to set a new password');
        return false;
      }
      
      if (formData.newPassword.length < 6) {
        setError('New password must be at least 6 characters long');
        return false;
      }
      
      if (formData.newPassword !== formData.confirmPassword) {
        setError('New passwords do not match');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      setError('');

      // In production, this would call your API to update the profile
      // For demo purposes, we'll simulate the API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Update user data in auth context
      // This would typically be handled by the API response
      const updatedUser = {
        ...user!,
        name: formData.name,
        email: formData.email,
        picture: profilePicture,
      };

      // Update localStorage (in production, this would be handled by the auth context)
      localStorage.setItem('user_data', JSON.stringify(updatedUser));

      setSuccess('Profile updated successfully!');
      
      // Close dialog after success
      setTimeout(() => {
        onClose();
        // Refresh the page to reflect changes (in production, use proper state management)
        window.location.reload();
      }, 1500);

    } catch (err) {
      setError('Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 2 }
      }}
    >
      <DialogTitle sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        pb: 1,
      }}>
        <Typography variant="h6" component="div">
          Update Profile
        </Typography>
        <IconButton onClick={handleClose} disabled={loading}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        {/* Profile Picture Section */}
        <Box sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          mb: 3 
        }}>
          <Box sx={{ position: 'relative', mb: 2 }}>
            <Avatar
              src={profilePicture}
              sx={{ 
                width: 80, 
                height: 80, 
                fontSize: '2rem',
                bgcolor: 'primary.main',
              }}
            >
              {formData.name.charAt(0).toUpperCase()}
            </Avatar>
            <IconButton
              component="label"
              sx={{
                position: 'absolute',
                bottom: -5,
                right: -5,
                bgcolor: 'primary.main',
                color: 'white',
                width: 32,
                height: 32,
                '&:hover': {
                  bgcolor: 'primary.dark',
                }
              }}
            >
              <PhotoCameraIcon sx={{ fontSize: 16 }} />
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={handleProfilePictureChange}
              />
            </IconButton>
          </Box>
          <Typography variant="body2" color="text.secondary">
            Click the camera icon to change your profile picture
          </Typography>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* Basic Information */}
        <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
          Basic Information
        </Typography>

        <TextField
          fullWidth
          label="Full Name"
          value={formData.name}
          onChange={handleInputChange('name')}
          margin="normal"
          required
        />

        <TextField
          fullWidth
          label="Email Address"
          type="email"
          value={formData.email}
          onChange={handleInputChange('email')}
          margin="normal"
          required
        />

        <Divider sx={{ my: 3 }} />

        {/* Password Section */}
        <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
          Change Password (Optional)
        </Typography>

        <TextField
          fullWidth
          label="Current Password"
          type="password"
          value={formData.currentPassword}
          onChange={handleInputChange('currentPassword')}
          margin="normal"
          helperText="Required only if you want to change your password"
        />

        <TextField
          fullWidth
          label="New Password"
          type="password"
          value={formData.newPassword}
          onChange={handleInputChange('newPassword')}
          margin="normal"
          helperText="Leave empty to keep current password"
        />

        <TextField
          fullWidth
          label="Confirm New Password"
          type="password"
          value={formData.confirmPassword}
          onChange={handleInputChange('confirmPassword')}
          margin="normal"
        />
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 1 }}>
        <Button 
          onClick={handleClose} 
          disabled={loading}
          sx={{ mr: 1 }}
        >
          Cancel
        </Button>
        <Button 
          onClick={handleSubmit}
          variant="contained"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {loading ? 'Updating...' : 'Update Profile'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ProfileDialog;
