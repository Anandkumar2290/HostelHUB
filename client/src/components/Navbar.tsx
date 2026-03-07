import React, { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Avatar,
  Divider,
  ListItemIcon,
  useTheme,
  useMediaQuery,
  Popover,
  List,
  ListItem,
  ListItemText,
  Chip,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  AccountCircle as AccountCircleIcon,
  Menu as MenuIcon,
  Logout as LogoutIcon,
  Settings as SettingsIcon,
  Person as PersonIcon,
  Payment as PaymentIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useLocation } from 'react-router-dom';
import ProfileDialog from './ProfileDialog';

interface Notification {
  id: number;
  title: string;
  message: string;
  time: string;
  type: 'warning' | 'info' | 'success';
}

interface NavbarProps {
  onMobileMenuToggle: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onMobileMenuToggle }) => {
  const [profileAnchorEl, setProfileAnchorEl] = useState<null | HTMLElement>(null);
  const [notificationAnchorEl, setNotificationAnchorEl] = useState<null | HTMLElement>(null);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  
  // Initialize notifications from localStorage or default data
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    try {
      const savedNotifications = localStorage.getItem('hostel_notifications');
      if (savedNotifications) {
        return JSON.parse(savedNotifications);
      }
    } catch (error) {
      console.error('Error loading notifications from localStorage:', error);
    }
    
    // Default notifications if none saved or error occurred
    return [
      {
        id: 1,
        title: 'Payment Overdue',
        message: 'Room 205 payment is 3 days overdue',
        time: '2 hours ago',
        type: 'warning' as const,
      },
      {
        id: 2,
        title: 'New Resident',
        message: 'John Doe has been added to Room 301',
        time: '1 day ago',
        type: 'info' as const,
      },
      {
        id: 3,
        title: 'Payment Received',
        message: 'Room 102 payment received successfully',
        time: '2 days ago',
        type: 'success' as const,
      },
    ];
  });
  
  const { user, logout } = useAuth();
  const theme = useTheme();
  const location = useLocation();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Save notifications to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('hostel_notifications', JSON.stringify(notifications));
    } catch (error) {
      console.error('Error saving notifications to localStorage:', error);
    }
  }, [notifications]);


  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setProfileAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setProfileAnchorEl(null);
  };

  const handleNotificationOpen = (event: React.MouseEvent<HTMLElement>) => {
    setNotificationAnchorEl(event.currentTarget);
  };

  const handleNotificationClose = () => {
    setNotificationAnchorEl(null);
  };

  const handleClearNotifications = () => {
    // In production, this would call an API to clear notifications
    // For now, we'll simulate clearing notifications
    setNotifications([]);
    setNotificationAnchorEl(null);
  };

  const handleClearSingleNotification = (notificationId: number) => {
    // In production, this would call an API to clear a specific notification
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  const handleOpenProfile = () => {
    setProfileDialogOpen(true);
    handleProfileMenuClose();
  };

  const handleCloseProfile = () => {
    setProfileDialogOpen(false);
  };

  const handleLogout = () => {
    logout();
    handleProfileMenuClose();
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return <WarningIcon color="warning" />;
      case 'success':
        return <PaymentIcon color="success" />;
      default:
        return <NotificationsIcon color="primary" />;
    }
  };

  return (
    <AppBar 
      position="static" 
      elevation={1}
      sx={{ 
        width: '100%', // Full width on all devices
        zIndex: theme.zIndex.drawer + 1, // Above drawer
        flexShrink: 0, // Don't shrink
      }}
    >
      <Toolbar 
        sx={{ 
          minHeight: { xs: 56, sm: 64 },
          px: { xs: 1, sm: 2, md: 3 },
        }}
      >
        {/* Mobile Menu Button */}
        {isMobile && (
          <IconButton
            color="inherit"
            edge="start"
            onClick={onMobileMenuToggle}
            sx={{ 
              mr: { xs: 1, sm: 2 },
              p: { xs: 1, sm: 1.5 },
            }}
          >
            <MenuIcon />
          </IconButton>
        )}

        {/* App Name Only */}
        <Typography 
          variant="h6"
          component="div" 
          sx={{ 
            flexGrow: 1,
            fontWeight: 700,
            fontSize: { xs: '1.2rem', sm: '1.3rem', md: '1.4rem' },
            color: 'inherit',
            letterSpacing: 0.5,
          }}
        >
          HostelHUB
        </Typography>

        {/* Right side actions */}
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: { xs: 0.5, sm: 1 },
        }}>
          {/* Notifications */}
          <IconButton 
            color="inherit" 
            onClick={handleNotificationOpen}
            sx={{ 
              p: { xs: 1, sm: 1.5 },
            }}
          >
            <Badge 
              badgeContent={notifications.length} 
              color="error"
              sx={{
                '& .MuiBadge-badge': {
                  fontSize: { xs: '0.7rem', sm: '0.75rem' },
                  minWidth: { xs: 16, sm: 20 },
                  height: { xs: 16, sm: 20 },
                }
              }}
            >
              <NotificationsIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
            </Badge>
          </IconButton>

          {/* Profile */}
          <IconButton 
            onClick={handleProfileMenuOpen} 
            sx={{ 
              p: { xs: 0.5, sm: 1 },
              ml: { xs: 0.5, sm: 1 },
            }}
          >
            {user?.picture ? (
              <Avatar 
                src={user.picture} 
                alt={user.name} 
                sx={{ 
                  width: { xs: 28, sm: 32, md: 36 }, 
                  height: { xs: 28, sm: 32, md: 36 },
                }} 
              />
            ) : (
              <Avatar 
                sx={{ 
                  width: { xs: 28, sm: 32, md: 36 }, 
                  height: { xs: 28, sm: 32, md: 36 },
                  bgcolor: 'secondary.main',
                  fontSize: { xs: '0.9rem', sm: '1rem', md: '1.1rem' },
                }}
              >
                {user?.name?.charAt(0) || 'U'}
              </Avatar>
            )}
          </IconButton>
        </Box>
      </Toolbar>

      {/* Profile Menu */}
      <Menu
        anchorEl={profileAnchorEl}
        open={Boolean(profileAnchorEl)}
        onClose={handleProfileMenuClose}
        onClick={handleProfileMenuClose}
        PaperProps={{
          elevation: 0,
          sx: {
            overflow: 'visible',
            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
            mt: 1.5,
            minWidth: 200,
            '& .MuiAvatar-root': {
              width: 32,
              height: 32,
              ml: -0.5,
              mr: 1,
            },
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="subtitle1">{user?.name}</Typography>
          <Typography variant="body2" color="text.secondary">
            {user?.email}
          </Typography>
          <Chip 
            label={user?.role || 'Admin'} 
            size="small" 
            color="primary" 
            sx={{ mt: 0.5 }} 
          />
        </Box>
        <Divider />
        <MenuItem onClick={handleOpenProfile}>
          <ListItemIcon>
            <PersonIcon fontSize="small" />
          </ListItemIcon>
          Update Profile
        </MenuItem>
        <MenuItem onClick={handleProfileMenuClose}>
          <ListItemIcon>
            <SettingsIcon fontSize="small" />
          </ListItemIcon>
          Settings
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>

      {/* Notifications Popover */}
      <Popover
        open={Boolean(notificationAnchorEl)}
        anchorEl={notificationAnchorEl}
        onClose={handleNotificationClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        PaperProps={{
          sx: { 
            width: { xs: '90vw', sm: 380, md: 400 }, 
            maxWidth: 400,
            maxHeight: { xs: '70vh', sm: 500 },
            mx: { xs: 1, sm: 0 },
          }
        }}
      >
        <Box sx={{ 
          p: { xs: 1.5, sm: 2 }, 
          borderBottom: '1px solid', 
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <Typography variant="h6" sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' } }}>
            Notifications
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Badge 
              badgeContent={notifications.length} 
              color="primary" 
              sx={{ 
                '& .MuiBadge-badge': { 
                  fontSize: '0.7rem',
                  minWidth: 18,
                  height: 18,
                } 
              }} 
            />
            {notifications.length > 0 && (
              <IconButton 
                size="small" 
                onClick={handleClearNotifications}
                sx={{ 
                  color: 'text.secondary',
                  '&:hover': { color: 'error.main' }
                }}
              >
                <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>
                  Clear All
                </Typography>
              </IconButton>
            )}
          </Box>
        </Box>
        <List sx={{ p: 0, maxHeight: { xs: '50vh', sm: 350 }, overflow: 'auto' }}>
          {notifications.length === 0 ? (
            <ListItem sx={{ textAlign: 'center', py: 4 }}>
              <ListItemText
                primary={
                  <Typography variant="body2" color="text.secondary">
                    No notifications
                  </Typography>
                }
              />
            </ListItem>
          ) : (
            notifications.map((notification) => (
              <ListItem 
                key={notification.id} 
                divider
                sx={{ 
                  px: { xs: 1.5, sm: 2 },
                  py: { xs: 1, sm: 1.5 },
                  '&:hover': {
                    backgroundColor: 'action.hover',
                  }
                }}
              >
                <ListItemIcon sx={{ minWidth: { xs: 36, sm: 40 } }}>
                  {getNotificationIcon(notification.type)}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography 
                      variant="subtitle2" 
                      sx={{ 
                        fontSize: { xs: '0.9rem', sm: '1rem' },
                        fontWeight: 600,
                        mb: 0.5,
                      }}
                    >
                      {notification.title}
                    </Typography>
                  }
                  secondary={
                    <>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ 
                          fontSize: { xs: '0.8rem', sm: '0.875rem' },
                          mb: 0.5,
                          lineHeight: 1.4,
                        }}
                      >
                        {notification.message}
                      </Typography>
                      <Typography 
                        variant="caption" 
                        color="text.secondary"
                        sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}
                      >
                        {notification.time}
                      </Typography>
                    </>
                  }
                />
                <IconButton 
                  size="small"
                  onClick={() => handleClearSingleNotification(notification.id)}
                  sx={{ 
                    ml: 1,
                    color: 'text.secondary',
                    '&:hover': { color: 'error.main' }
                  }}
                >
                  <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>
                    ×
                  </Typography>
                </IconButton>
              </ListItem>
            ))
          )}
        </List>
        <Box sx={{ 
          p: { xs: 1.5, sm: 2 }, 
          textAlign: 'center', 
          borderTop: '1px solid', 
          borderColor: 'divider',
        }}>
          <Typography 
            variant="body2" 
            color="primary" 
            sx={{ 
              cursor: 'pointer',
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              fontWeight: 500,
              '&:hover': {
                textDecoration: 'underline',
              }
            }}
          >
            View All Notifications
          </Typography>
        </Box>
      </Popover>

      {/* Profile Update Dialog */}
      <ProfileDialog 
        open={profileDialogOpen}
        onClose={handleCloseProfile}
      />
    </AppBar>
  );
};

export default Navbar;
