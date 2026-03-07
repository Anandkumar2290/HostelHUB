import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Box, useTheme, useMediaQuery } from '@mui/material';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Register from './pages/Register';
import RoleBasedDashboard from './components/Dashboard/RoleBasedDashboard';
import Residents from './pages/Residents';
import Rooms from './pages/Rooms';
import Reports from './pages/Reports';
import InvitationRegister from './components/Auth/InvitationRegister';

function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handleMobileToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMobileClose = () => {
    setMobileOpen(false);
  };

  return (
    <AuthProvider>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register-invitation" element={<InvitationRegister />} />
        
        {/* Protected Routes */}
        <Route path="/*" element={
          <ProtectedRoute>
            <Box sx={{ 
              display: 'flex', 
              flexDirection: 'column',
              height: '100vh', // Fixed viewport height
              width: '100%',
              overflow: 'hidden',
            }}>
              {/* Fixed navbar */}
              <Box sx={{ flexShrink: 0 }}>
                <Navbar onMobileMenuToggle={handleMobileToggle} />
              </Box>
              
              {/* Content area with sidebar - fills remaining height */}
              <Box sx={{ 
                display: 'flex', 
                flexGrow: 1, 
                overflow: 'hidden',
                minHeight: 0,
              }}>
                {/* Fixed sidebar */}
                <Box sx={{ flexShrink: 0 }}>
                  <Sidebar 
                    mobileOpen={mobileOpen} 
                    onMobileClose={handleMobileClose}
                  />
                </Box>
                
                {/* Scrollable content area */}
                <Box 
                  component="main" 
                  sx={{ 
                    flexGrow: 1,
                    width: { xs: '100%', md: 'calc(100% - 240px)' },
                    overflow: 'auto', // Only content scrolls
                    height: '100%',
                  }}
                >
                  <Box 
                    sx={{ 
                      p: { xs: 1, sm: 2, md: 3 },
                      minHeight: '100%', // Allow content to be taller than viewport
                    }}
                  >
                    <Routes>
                      <Route path="/" element={<RoleBasedDashboard />} />
                      <Route path="/residents" element={<Residents />} />
                      <Route path="/rooms" element={<Rooms />} />
                      <Route path="/reports" element={<Reports />} />
                    </Routes>
                  </Box>
                </Box>
              </Box>
            </Box>
          </ProtectedRoute>
        } />
      </Routes>
    </AuthProvider>
  );
}

export default App;
