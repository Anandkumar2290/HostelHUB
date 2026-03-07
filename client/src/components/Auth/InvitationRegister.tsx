import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  Paper,
  Chip,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Email as EmailIcon,
  Lock as LockIcon,
  Person as PersonIcon,
  Security as SecurityIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { dataStore } from '../../store/dataStore';
import { Link, useNavigate } from 'react-router-dom';

interface InvitationData {
  name: string;
  email: string;
  phone: string;
  roomNumber?: string;
  invitationCode: string;
}

const InvitationRegister: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  
  // Stepper state
  const [activeStep, setActiveStep] = useState(0);
  const steps = ['Verify Invitation', 'Create Account', 'Complete'];

  // Form state
  const [invitationCode, setInvitationCode] = useState('');
  const [invitationData, setInvitationData] = useState<InvitationData | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleVerifyInvitation = async () => {
    try {
      setLoading(true);
      setError('');
      
      if (!invitationCode.trim()) {
        setError('Please enter an invitation code');
        return;
      }

      // Verify invitation code from data store
      const invitation = dataStore.getInvitationByCode(invitationCode.trim());
      
      if (!invitation) {
        setError('Invalid invitation code. Please check with your hostel owner.');
        return;
      }

      if (invitation.status !== 'pending') {
        setError('Invitation already used or expired. Please contact your hostel owner.');
        return;
      }

      // Check if invitation has expired
      if (new Date() > invitation.expiresAt) {
        setError('Invitation has expired. Please contact your hostel owner.');
        return;
      }

      setInvitationData({
        name: invitation.residentName,
        email: invitation.residentEmail,
        phone: invitation.residentPhone,
        roomNumber: invitation.roomNumber,
        invitationCode: invitation.invitationCode,
      });
      
      setFormData({
        name: invitation.residentName,
        email: invitation.residentEmail,
        password: '',
        confirmPassword: '',
      });
      
      setSuccess('Invitation verified! Please create your account.');
      setActiveStep(1);
    } catch (err: any) {
      setError('Failed to verify invitation. Please try again.');
    } finally {
      setLoading(false);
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
    if (!formData.password) {
      setError('Password is required');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    return true;
  };

  const handleCreateAccount = async () => {
    try {
      if (!validateForm()) {
        return;
      }

      setLoading(true);
      setError('');
      
      // Register with resident role
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: invitationData?.phone || '', // Use phone from invitation
        roomNumber: invitationData?.roomNumber, // Use roomNumber from invitation
        password: formData.password,
        role: 'resident',
        invitationCode: invitationCode,
      });
      
      setSuccess('Account created successfully!');
      setActiveStep(2);
      
      // Redirect to dashboard after 2 seconds
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <SecurityIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Verify Your Invitation
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Enter the invitation code provided by your hostel owner to create your account.
            </Typography>
            
            <TextField
              fullWidth
              label="Invitation Code"
              value={invitationCode}
              onChange={(e) => setInvitationCode(e.target.value)}
              placeholder="e.g., HOSTEL-INV-123456"
              margin="normal"
              sx={{ maxWidth: 400 }}
            />
            
            <Button
              variant="contained"
              onClick={handleVerifyInvitation}
              disabled={loading}
              sx={{ mt: 2 }}
            >
              {loading ? <CircularProgress size={20} /> : 'Verify Invitation'}
            </Button>
          </Box>
        );

      case 1:
        return (
          <Box sx={{ py: 4 }}>
            {invitationData && (
              <Box sx={{ mb: 4 }}>
                <Alert severity="success" sx={{ mb: 2 }}>
                  <Typography variant="body2">
                    <strong>Invitation verified for:</strong>
                  </Typography>
                  <Typography variant="body2">
                    Name: {invitationData.name}
                  </Typography>
                  <Typography variant="body2">
                    Email: {invitationData.email}
                  </Typography>
                  {invitationData.roomNumber && (
                    <Typography variant="body2">
                      Room: {invitationData.roomNumber}
                    </Typography>
                  )}
                </Alert>
              </Box>
            )}
            
            <Typography variant="h5" gutterBottom>
              Create Your Account
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Set up your password to complete your registration.
            </Typography>
            
            <TextField
              fullWidth
              label="Full Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              margin="normal"
              disabled
              helperText="Pre-filled from invitation"
            />
            
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              margin="normal"
              disabled
              helperText="Pre-filled from invitation"
            />
            
            <TextField
              fullWidth
              label="Password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              margin="normal"
              required
            />
            
            <TextField
              fullWidth
              label="Confirm Password"
              type="password"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              margin="normal"
              required
            />
            
            <Button
              variant="contained"
              onClick={handleCreateAccount}
              disabled={loading}
              sx={{ mt: 2 }}
            >
              {loading ? <CircularProgress size={20} /> : 'Create Account'}
            </Button>
          </Box>
        );

      case 2:
        return (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CheckCircleIcon sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Registration Complete!
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Your account has been created successfully. You will be redirected to your dashboard shortly.
            </Typography>
            
            {invitationData && (
              <Box sx={{ mt: 3 }}>
                <Chip
                  icon={<PersonIcon />}
                  label={`Room: ${invitationData.roomNumber || 'Not Assigned'}`}
                  color="primary"
                  sx={{ mr: 1 }}
                />
                <Chip
                  icon={<EmailIcon />}
                  label={invitationData.email}
                  color="secondary"
                />
              </Box>
            )}
          </Box>
        );

      default:
        return null;
    }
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
          maxWidth: 500,
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
          borderRadius: 2,
        }}
      >
        <CardContent sx={{ p: 4 }}>
          {/* Logo and Title */}
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom>
              HostelHUB
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Resident Registration with Invitation
            </Typography>
          </Box>

          {/* Stepper */}
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {/* Step Content */}
          <Paper sx={{ p: 2, mb: 2 }}>
            {renderStepContent(activeStep)}
          </Paper>

          {/* Alerts */}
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

          {/* Back to Login */}
          {activeStep === 0 && (
            <Box sx={{ textAlign: 'center', mt: 2 }}>
              <Typography variant="body2">
                Already have an account?{' '}
                <Link to="/login" style={{ textDecoration: 'none' }}>
                  Sign in here
                </Link>
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default InvitationRegister;
