import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Avatar,
  Chip,
  Button,
  LinearProgress,
} from '@mui/material';
import {
  WavingHand as WelcomeIcon,
  Home as HomeIcon,
  Notifications as NotificationsIcon,
  Payment as PaymentIcon,
  Assignment as AssignmentIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';

interface UserWelcomeProps {
  userName?: string;
  userRole?: string;
  lastLogin?: Date;
}

export const UserWelcome: React.FC<UserWelcomeProps> = ({ 
  userName, 
  userRole, 
  lastLogin 
}) => {
  const { isOwner, isResident } = useAuth();

  const getWelcomeMessage = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getRoleIcon = () => {
    if (isOwner()) return '👨‍💼';
    if (isResident()) return '👤';
    return '👋';
  };

  const getRoleColor = () => {
    if (isOwner()) return '#1976d2';
    if (isResident()) return '#388e3c';
    return '#757575';
  };

  return (
    <Card sx={{ 
      mb: 3, 
      background: `linear-gradient(135deg, ${getRoleColor()} 0%, ${getRoleColor()}cc 100%)`,
      color: 'white'
    }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar sx={{ 
            bgcolor: 'white', 
            color: getRoleColor(),
            width: 64, 
            height: 64,
            mr: 2,
            fontSize: '1.5rem'
          }}>
            {getRoleIcon()}
          </Avatar>
          <Box>
            <Typography variant="h4" sx={{ color: 'white', mb: 1 }}>
              {getWelcomeMessage()}, {userName || 'User'}!
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.8)' }}>
              Welcome to HostelHUB
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Chip 
            icon={<HomeIcon />}
            label={userRole || 'User'}
            size="medium"
            sx={{ 
              bgcolor: 'rgba(255,255,255,0.2)', 
              color: 'white',
              fontWeight: 'bold'
            }}
          />
          {lastLogin && (
            <Chip 
              label={`Last login: ${new Date(lastLogin).toLocaleDateString()}`}
              size="small"
              sx={{ 
                bgcolor: 'rgba(255,255,255,0.1)', 
                color: 'white'
              }}
            />
          )}
        </Box>

        <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
          {isOwner() && (
            <Button 
              variant="contained" 
              startIcon={<AssignmentIcon />}
              sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
            >
              Management Panel
            </Button>
          )}
          {isResident() && (
            <Button 
              variant="contained" 
              startIcon={<PaymentIcon />}
              sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
            >
              Pay Rent
            </Button>
          )}
          <Button 
            variant="outlined" 
            startIcon={<NotificationsIcon />}
            sx={{ color: 'white', borderColor: 'white' }}
          >
            Notifications
          </Button>
        </Box>

        {isOwner() && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
              📊 You have full access to manage residents, rooms, payments, and generate reports.
            </Typography>
          </Box>
        )}

        {isResident() && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
              🏠 View your room details, submit maintenance requests, and track payments.
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};
