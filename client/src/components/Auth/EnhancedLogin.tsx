import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Divider,
  Alert,
  CircularProgress,
  Tab,
  Tabs,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Apartment,
  Person,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';

interface LoginProps {
  onLoginSuccess?: () => void;
}

export const EnhancedLogin: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const { login, loading, error } = useAuth();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'resident'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Determine role from selected tab
    const selectedRole = activeTab === 0 ? 'resident' : 'owner';
    
    try {
      await login(formData.email, formData.password, selectedRole);
      onLoginSuccess?.();
    } catch (error: any) {
      // Handle error
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        p: 2,
      }}
    >
      <Card
        sx={{
          width: '100%',
          maxWidth: 450,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom align="center">
            HostelHUB Login
          </Typography>
          
          <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
            Choose your role to continue
          </Typography>

          {/* Role Selection Tabs */}
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
            <Tabs
              value={activeTab}
              onChange={(e, newValue) => setActiveTab(newValue)}
              variant="fullWidth"
            >
              <Tab 
                icon={<Person />} 
                label="Resident" 
                value="resident"
              />
              <Tab 
                icon={<Apartment />} 
                label="Owner" 
                value="owner"
              />
            </Tabs>
          </Box>

          {/* Role-specific help text */}
          <Alert severity="info" sx={{ mb: 3 }}>
            <Typography variant="body2">
              {activeTab === 0 
                ? '👤 Resident Login: Access your room details, pay rent, and submit issues.'
                : '🏢 Owner Login: Manage residents, rooms, payments, and hostel operations.'
              }
            </Typography>
          </Alert>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {/* Login Form */}
          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              margin="normal"
              variant="outlined"
              required
              disabled={loading}
            />
            
            <TextField
              fullWidth
              label="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleInputChange}
              margin="normal"
              variant="outlined"
              required
              disabled={loading}
              InputProps={{
                endAdornment: (
                  <IconButton
                    onClick={togglePasswordVisibility}
                    edge="end"
                    disabled={loading}
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                ),
              }}
            />

            {/* Role-specific login hints */}
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              {activeTab === 0 
                ? '💡 Resident Login: Need invitation code from hostel owner to register'
                : '💡 Owner Login: Use owner@hostelhub.com (any 6+ character password)'
              }
            </Typography>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              color="primary"
              size="large"
              sx={{ mt: 2, mb: 2 }}
              disabled={loading}
            >
              {loading ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                `Login as ${activeTab === 0 ? 'Resident' : 'Owner'}`
              )}
            </Button>
          </Box>

          {/* Role-specific Information */}
          <Box sx={{ mt: 3 }}>
            {activeTab === 0 ? (
              <Alert severity="info">
                <Typography variant="body2">
                  <strong>Resident Portal:</strong> Access your room details, make payments, 
                  submit maintenance requests, and communicate with hostel management.
                </Typography>
              </Alert>
            ) : (
              <Alert severity="info">
                <Typography variant="body2">
                  <strong>Owner Portal:</strong> Manage residents, rooms, payments, and view analytics. 
                  Full access to hostel management features.
                </Typography>
              </Alert>
            )}
          </Box>

          {/* Demo Credentials */}
          <Alert severity="success" sx={{ mt: 2 }}>
            <Typography variant="body2" gutterBottom>
              <strong>Demo Credentials:</strong>
            </Typography>
            <Typography variant="body2" component="div">
              <strong>Owner Login:</strong><br />
              Email: owner@hostelhub.com<br />
              Password: any 6+ characters<br /><br />
              <strong>Residents:</strong> Need invitation code from owner
            </Typography>
          </Alert>

          {/* Additional Links */}
          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              {activeTab === 0 ? (
                <>
                  Don't have an account?{' '}
                  <Button
                    color="primary"
                    size="small"
                    onClick={() => window.location.href = '/register'}
                  >
                    Sign Up
                  </Button>
                </>
              ) : (
                <>
                  Need owner access?{' '}
                  <Button
                    color="primary"
                    size="small"
                    onClick={() => window.location.href = '/owner-register'}
                  >
                    Contact Admin
                  </Button>
                </>
              )}
            </Typography>
          </Box>

          {/* Help Section */}
          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary">
              Having trouble?{' '}
              <Button
                color="primary"
                size="small"
                onClick={() => window.location.href = '/help'}
              >
                Get Help
              </Button>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};
