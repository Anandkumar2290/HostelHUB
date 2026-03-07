import React, { createContext, useContext, useState, useEffect } from 'react';
import { dataStore } from '../store/dataStore';

interface User {
  id: string;
  email: string;
  name: string;
  picture?: string;
  role: 'owner' | 'resident' | 'admin' | 'manager' | 'staff';
  isActive?: boolean;
  lastLogin?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string, role?: string) => Promise<void>;
  logout: () => void;
  register: (userData: any) => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
  refreshToken: () => Promise<void>;
  hasRole: (role: string) => boolean;
  isOwner: () => boolean;
  isResident: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // JWT token validation
  const validateToken = (token: string): boolean => {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return false;
      
      const payload = JSON.parse(atob(parts[1]));
      const currentTime = Date.now() / 1000;
      
      if (payload.exp && payload.exp < currentTime) {
        return false;
      }
      
      return true;
    } catch (error) {
      return false;
    }
  };

  // Generate mock JWT token
  const generateJWT = (user: any): string => {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60), // 24 hours
    }));
    const signature = btoa('mock-signature');
    
    return `${header}.${payload}.${signature}`;
  };

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const userData = localStorage.getItem('user_data');
    
    if (token && userData) {
      try {
        if (!validateToken(token)) {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user_data');
          setLoading(false);
          return;
        }
        
        const parsedUser = JSON.parse(userData);
        if (parsedUser.createdAt && typeof parsedUser.createdAt === 'string') {
          parsedUser.createdAt = new Date(parsedUser.createdAt);
        }
        if (parsedUser.updatedAt && typeof parsedUser.updatedAt === 'string') {
          parsedUser.updatedAt = new Date(parsedUser.updatedAt);
        }
        if (parsedUser.lastLogin && typeof parsedUser.lastLogin === 'string') {
          parsedUser.lastLogin = new Date(parsedUser.lastLogin);
        }
        setUser(parsedUser);
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem('user_data', JSON.stringify(user));
    } else {
      localStorage.removeItem('user_data');
    }
  }, [user]);

  const login = async (email: string, password: string, role?: string) => {
    try {
      setLoading(true);
      setError(null);
      
      // Validate user exists in data store
      const existingUser = dataStore.getUserByEmail(email);
      
      if (!existingUser) {
        if (email === 'owner@hostelhub.com') {
          throw new Error('Owner account not found. Please register as owner first.');
        } else {
          throw new Error('User not registered. You need an invitation from the hostel owner to register.');
        }
      }
      
      if (!existingUser.isActive) {
        throw new Error('Account is deactivated. Please contact hostel owner.');
      }
      
      // For demo purposes, accept any password (minimum 6 characters) for registered users
      // In production, this would validate against stored password hash
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters long.');
      }
      
      // Update last login
      dataStore.updateUser(existingUser.id, { lastLogin: new Date() });
      
      const token = generateJWT(existingUser);
      
      localStorage.setItem('auth_token', token);
      setUser(existingUser);
      
    } catch (error: any) {
      console.error('Login error:', error);
      setError(error.message || 'Login failed');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
    setUser(null);
  };

  const register = async (userData: any) => {
    try {
      setLoading(true);
      setError(null);
      
      // Validate invitation code if provided
      if (userData.invitationCode) {
        const invitation = dataStore.getInvitationByCode(userData.invitationCode);
        if (!invitation) {
          throw new Error('Invalid invitation code. Please contact your hostel owner.');
        }
        
        if (invitation.status !== 'pending') {
          throw new Error('Invitation already used or expired. Please contact your hostel owner.');
        }
        
        if (invitation.residentEmail !== userData.email) {
          throw new Error('Email does not match invitation. Please use the email from your invitation.');
        }
        
        // Mark invitation as accepted
        dataStore.updateInvitation(invitation.id, {
          status: 'accepted',
          acceptedAt: new Date(),
        });
        
        // Update room occupancy if room is assigned
        if (invitation.roomNumber) {
          const room = dataStore.getRoomByNumber(invitation.roomNumber);
          if (room) {
            const newOccupancy = room.currentOccupancy + 1;
            dataStore.updateRoom(room.id, {
              currentOccupancy: newOccupancy,
              status: newOccupancy >= room.capacity ? 'occupied' : 'available'
            });
          }
        }
        
        // Use invitation data for user creation
        userData.phone = invitation.residentPhone;
        userData.roomNumber = invitation.roomNumber;
      }
      
      // Check if user already exists
      const existingUser = dataStore.getUserByEmail(userData.email);
      if (existingUser) {
        throw new Error('User with this email already exists. Please use a different email or login.');
      }
      
      // Add user to data store
      const newUser = dataStore.addUser({
        name: userData.name,
        email: userData.email,
        phone: userData.phone || '',
        role: userData.role || 'resident',
        roomNumber: userData.roomNumber,
        isActive: true,
        invitationCode: userData.invitationCode,
      });
      
      // Create initial payment record if room is assigned
      if (userData.roomNumber) {
        const room = dataStore.getRoomByNumber(userData.roomNumber);
        if (room) {
          const currentMonth = new Date().toLocaleString('default', { month: 'long' });
          const currentYear = new Date().getFullYear();
          
          dataStore.addPayment({
            residentId: newUser.id,
            amount: room.rentPerPerson,
            paidAmount: 0,
            balanceAmount: room.rentPerPerson,
            datePaid: '',
            dueDate: new Date(new Date().setDate(new Date().getDate() + 7)).toISOString().split('T')[0],
            isPaid: false,
            paymentMethod: '',
            month: currentMonth,
            year: currentYear,
            status: 'pending',
          });
        }
      }
      
      const token = generateJWT(newUser);
      
      localStorage.setItem('auth_token', token);
      setUser(newUser);
      
    } catch (error: any) {
      console.error('Registration error:', error);
      setError(error.message || 'Registration failed');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateUser = (userData: Partial<User>) => {
    setUser(prev => prev ? { ...prev, ...userData } : null);
  };

  const refreshToken = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token || !validateToken(token)) {
        throw new Error('Invalid or expired token');
      }
      
      if (user) {
        const newToken = generateJWT(user);
        localStorage.setItem('auth_token', newToken);
      }
    } catch (error: any) {
      console.error('Token refresh error:', error);
      logout();
    }
  };

  const hasRole = (role: string): boolean => {
    return user?.role === role;
  };

  const isOwner = (): boolean => {
    return user?.role === 'owner';
  };

  const isResident = (): boolean => {
    return user?.role === 'resident';
  };

  const value: AuthContextType = {
    user,
    loading,
    error,
    login,
    logout,
    register,
    updateUser,
    refreshToken,
    hasRole,
    isOwner,
    isResident,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
