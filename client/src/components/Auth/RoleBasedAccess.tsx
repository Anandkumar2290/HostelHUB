import React from 'react';
import { Box, Typography, Alert, Button } from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface RoleBasedAccessProps {
  children: React.ReactNode;
  allowedRoles?: string[];
  ownerOnly?: boolean;
  residentOnly?: boolean;
  fallback?: React.ReactNode;
}

export const RoleBasedAccess: React.FC<RoleBasedAccessProps> = ({
  children,
  allowedRoles,
  ownerOnly = false,
  residentOnly = false,
  fallback
}) => {
  const { user, isOwner, isResident } = useAuth();
  const navigate = useNavigate();

  // Check if user is authenticated
  if (!user) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Alert severity="warning" sx={{ mb: 2 }}>
          <Typography variant="body1">
            Please login to access this page.
          </Typography>
        </Alert>
        <Button variant="contained" onClick={() => navigate('/login')}>
          Go to Login
        </Button>
      </Box>
    );
  }

  // Check role-based access
  let hasAccess = false;

  if (ownerOnly) {
    hasAccess = isOwner();
  } else if (residentOnly) {
    hasAccess = isResident();
  } else if (allowedRoles) {
    hasAccess = allowedRoles.includes(user.role);
  } else {
    hasAccess = true; // Default access if no restrictions
  }

  if (!hasAccess) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          <Typography variant="h6" gutterBottom>
            Access Denied
          </Typography>
          <Typography variant="body1">
            You don't have permission to access this page.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Current role: <strong>{user.role}</strong>
          </Typography>
        </Alert>
        <Button 
          variant="contained" 
          onClick={() => navigate('/dashboard')}
          sx={{ mt: 2 }}
        >
          Go to Dashboard
        </Button>
      </Box>
    );
  }

  return <>{children}</>;
};

// Higher-order component for protecting routes
export const withRoleBasedAccess = <P extends object>(
  Component: React.ComponentType<P>,
  options: Omit<RoleBasedAccessProps, 'children'>
) => {
  return (props: P) => (
    <RoleBasedAccess {...options}>
      <Component {...props} />
    </RoleBasedAccess>
  );
};
