import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Alert,
} from '@mui/material';
import {
  Hotel as HotelIcon,
  Security as SecurityIcon,
  ArrowForward as ArrowForwardIcon,
} from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';

const Register: React.FC = () => {
  const navigate = useNavigate();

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
          maxWidth: 500,
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
          borderRadius: 2,
        }}
      >
        <CardContent sx={{ p: 4 }}>
          {/* Logo and Title */}
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <HotelIcon sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
            <Typography variant="h4" component="h1" gutterBottom>
              HostelHUB
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Secure Hostel Management System
            </Typography>
          </Box>

          {/* Security Notice */}
          <Alert 
            severity="info" 
            sx={{ mb: 4 }}
            icon={<SecurityIcon />}
          >
            <Typography variant="body2" gutterBottom>
              <strong>Enhanced Security Registration</strong>
            </Typography>
            <Typography variant="body2">
              For security and proper management, residents can only register with a valid invitation code from their hostel owner.
            </Typography>
          </Alert>

          {/* Registration Options */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Resident Registration */}
            <Card sx={{ border: '2px solid', borderColor: 'primary.main' }}>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <Typography variant="h6" gutterBottom>
                  🏠 Resident Registration
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Register with your hostel invitation code
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<SecurityIcon />}
                  onClick={() => navigate('/register-invitation')}
                  sx={{ mb: 1 }}
                >
                  Register with Invitation
                </Button>
                <Typography variant="caption" display="block" color="text.secondary">
                  Need an invitation? Contact your hostel owner.
                </Typography>
              </CardContent>
            </Card>

            {/* Owner Registration */}
            <Card sx={{ border: '2px solid', borderColor: 'success.main' }}>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <Typography variant="h6" gutterBottom>
                  👨‍💼 Owner Registration
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Register as a hostel owner (verification required)
                </Typography>
                <Button
                  variant="outlined"
                  color="success"
                  startIcon={<ArrowForwardIcon />}
                  onClick={() => navigate('/owner-register')}
                >
                  Register as Owner
                </Button>
                <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1 }}>
                  Business verification required.
                </Typography>
              </CardContent>
            </Card>
          </Box>

          {/* Back to Login */}
          <Box sx={{ textAlign: 'center', mt: 3 }}>
            <Typography variant="body2">
              Already have an account?{' '}
              <Link to="/login" style={{ textDecoration: 'none' }}>
                Sign in here
              </Link>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Register;
