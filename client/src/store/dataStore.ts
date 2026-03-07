// Centralized data store for HostelHUB application
// This acts as our "database" for the frontend application

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'owner' | 'resident';
  roomNumber?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
  invitationCode?: string;
}

export interface Room {
  id: string;
  roomNumber: string;
  capacity: number;
  currentOccupancy: number;
  rentPerPerson: number;
  amenities: string[];
  status: 'available' | 'occupied' | 'maintenance';
  floor: string;
}

export interface Payment {
  id: string;
  residentId: string;
  amount: number;
  paidAmount: number;
  balanceAmount: number;
  datePaid: string;
  dueDate: string;
  isPaid: boolean;
  paymentMethod: string;
  month: string;
  year: number;
  status: 'pending' | 'paid' | 'overdue';
}

export interface Issue {
  id: string;
  residentId: string;
  title: string;
  description: string;
  category: 'maintenance' | 'cleaning' | 'security' | 'other';
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
  response?: string;
}

export interface Invitation {
  id: string;
  residentName: string;
  residentEmail: string;
  residentPhone: string;
  roomNumber?: string;
  invitationCode: string;
  status: 'pending' | 'accepted' | 'expired';
  createdAt: Date;
  expiresAt: Date;
  acceptedAt?: Date;
}

class DataStore {
  private users: User[] = [];
  private rooms: Room[] = [];
  private payments: Payment[] = [];
  private issues: Issue[] = [];
  private invitations: Invitation[] = [];

  constructor() {
    console.log('DataStore constructor called');
    this.initializeData();
    console.log('DataStore initialized with:', {
      users: this.users.length,
      rooms: this.rooms.length,
      payments: this.payments.length,
      issues: this.issues.length,
      invitations: this.invitations.length
    });
  }

  private initializeData() {
    // Initialize with owner
    this.users = [
      {
        id: 'owner-1',
        name: 'Hostel Owner',
        email: 'owner@hostelhub.com',
        phone: '1234567890',
        role: 'owner' as const,
        isActive: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date(),
      }
    ];

    // Initialize rooms
    this.rooms = [
      {
        id: 'room-1',
        roomNumber: 'A101',
        capacity: 2,
        currentOccupancy: 1,
        rentPerPerson: 5000,
        amenities: ['WiFi', 'AC', 'Attached Bathroom', 'Study Table'],
        status: 'available' as const, // Changed from 'occupied' to 'available' since not at full capacity
        floor: '1st Floor',
      },
      {
        id: 'room-2',
        roomNumber: 'A102',
        capacity: 2,
        currentOccupancy: 0,
        rentPerPerson: 5000,
        amenities: ['WiFi', 'AC', 'Attached Bathroom', 'Study Table'],
        status: 'available' as const,
        floor: '1st Floor',
      },
      {
        id: 'room-3',
        roomNumber: 'B201',
        capacity: 3,
        currentOccupancy: 2,
        rentPerPerson: 4000,
        amenities: ['WiFi', 'AC', 'Common Bathroom'],
        status: 'available' as const, // Changed from 'occupied' to 'available' since not at full capacity
        floor: '2nd Floor',
      },
      {
        id: 'room-4',
        roomNumber: 'B202',
        capacity: 3,
        currentOccupancy: 1,
        rentPerPerson: 4000,
        amenities: ['WiFi', 'AC', 'Common Bathroom'],
        status: 'available' as const,
        floor: '2nd Floor',
      },
      {
        id: 'room-5',
        roomNumber: 'C301',
        capacity: 4,
        currentOccupancy: 0,
        rentPerPerson: 3000,
        amenities: ['WiFi', 'Common Bathroom'],
        status: 'available' as const,
        floor: '3rd Floor',
      },
    ];

    // Update room statuses based on occupancy
    this.updateAllRoomStatuses();

    // Initialize sample residents that match the payments
    this.users.push(
      {
        id: 'resident-1',
        name: 'Anand Kumar',
        email: 'anand@example.com',
        phone: '9876543210',
        role: 'resident' as const,
        roomNumber: 'A101',
        isActive: true,
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date(),
      },
      {
        id: 'resident-2',
        name: 'Priya Sharma',
        email: 'priya@example.com',
        phone: '9876543211',
        role: 'resident' as const,
        roomNumber: 'B201',
        isActive: true,
        createdAt: new Date('2024-01-20'),
        updatedAt: new Date(),
      }
    );

    // Initialize some sample payments with current month data
    const currentMonth = new Date().toLocaleString('default', { month: 'long' });
    const currentYear = new Date().getFullYear();
    
    this.payments = [
      {
        id: 'payment-1',
        residentId: 'resident-1',
        amount: 5000,
        paidAmount: 5000,
        balanceAmount: 0,
        datePaid: new Date().toISOString(),
        dueDate: new Date(currentYear, new Date().getMonth(), 1).toISOString(),
        isPaid: true,
        paymentMethod: 'Online Transfer',
        month: currentMonth,
        year: currentYear,
        status: 'paid' as const,
      },
      {
        id: 'payment-2',
        residentId: 'resident-2',
        amount: 4000,
        paidAmount: 2000,
        balanceAmount: 2000,
        datePaid: new Date().toISOString(),
        dueDate: new Date(currentYear, new Date().getMonth(), 1).toISOString(),
        isPaid: false,
        paymentMethod: 'Cash',
        month: currentMonth,
        year: currentYear,
        status: 'pending' as const,
      },
    ];

    // Initialize some sample issues
    this.issues = [
      {
        id: 'issue-1',
        residentId: 'resident-1',
        title: 'AC not working',
        description: 'The AC in room A101 is not cooling properly',
        category: 'maintenance' as const,
        priority: 'high' as const,
        status: 'open' as const,
        createdAt: new Date('2024-02-20'),
        updatedAt: new Date('2024-02-20'),
      },
      {
        id: 'issue-2',
        residentId: 'resident-2',
        title: 'WiFi connection issues',
        description: 'Intermittent WiFi connectivity in room B201',
        category: 'maintenance' as const,
        priority: 'medium' as const,
        status: 'in_progress' as const,
        createdAt: new Date('2024-02-19'),
        updatedAt: new Date('2024-02-20'),
      },
    ];
  }

  // User management
  addUser(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): User {
    const newUser: User = {
      ...user,
      id: `user-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.push(newUser);
    this.saveToLocalStorage();
    return newUser;
  }

  getUserByEmail(email: string): User | undefined {
    return this.users.find(user => user.email === email && user.isActive);
  }

  getUserById(id: string): User | undefined {
    return this.users.find(user => user.id === id);
  }

  updateUser(id: string, updates: Partial<User>): User | null {
    const userIndex = this.users.findIndex(user => user.id === id);
    if (userIndex !== -1) {
      this.users[userIndex] = { ...this.users[userIndex], ...updates, updatedAt: new Date() };
      this.saveToLocalStorage();
      return this.users[userIndex];
    }
    return null;
  }

  getAllUsers(): User[] {
    return [...this.users];
  }

  getResidents(): User[] {
    return this.users.filter(user => user.role === 'resident' && user.isActive);
  }

  // Room management
  getRoomByNumber(roomNumber: string): Room | undefined {
    return this.rooms.find(room => room.roomNumber === roomNumber);
  }

  addRoom(room: Omit<Room, 'id'>): Room {
    const newRoom: Room = {
      ...room,
      id: `room-${Date.now()}`,
    };
    this.rooms.push(newRoom);
    this.saveToLocalStorage();
    return newRoom;
  }

  updateRoom(id: string, updates: Partial<Room>): Room | null {
    const roomIndex = this.rooms.findIndex(room => room.id === id);
    if (roomIndex !== -1) {
      // Update room with provided updates
      const updatedRoom = { ...this.rooms[roomIndex], ...updates };
      
      // Auto-update status based on occupancy
      if (updatedRoom.currentOccupancy >= updatedRoom.capacity) {
        updatedRoom.status = 'occupied';
      } else if (updatedRoom.currentOccupancy === 0) {
        updatedRoom.status = 'available';
      } else {
        updatedRoom.status = 'available'; // Partially occupied is still available for more residents
      }
      
      this.rooms[roomIndex] = updatedRoom;
      this.saveToLocalStorage();
      return this.rooms[roomIndex];
    }
    return null;
  }

  // Method to update all room statuses based on current occupancy
  updateAllRoomStatuses() {
    this.rooms = this.rooms.map(room => {
      let status: 'available' | 'occupied' | 'maintenance' = room.status;
      
      if (room.currentOccupancy >= room.capacity) {
        status = 'occupied';
      } else if (room.currentOccupancy === 0) {
        status = 'available';
      } else {
        status = 'available'; // Partially occupied rooms are available for more residents
      }
      
      return { ...room, status };
    });
    this.saveToLocalStorage();
  }

  getAllRooms(): Room[] {
    return [...this.rooms];
  }

  getAvailableRooms(): Room[] {
    return this.rooms.filter(room => room.status === 'available');
  }

  // Payment management
  addPayment(payment: Omit<Payment, 'id'>): Payment {
    const newPayment: Payment = {
      ...payment,
      id: `payment-${Date.now()}`,
    };
    this.payments.push(newPayment);
    this.saveToLocalStorage();
    return newPayment;
  }

  updatePayment(id: string, updates: Partial<Payment>): Payment | null {
    const paymentIndex = this.payments.findIndex(payment => payment.id === id);
    if (paymentIndex !== -1) {
      this.payments[paymentIndex] = { ...this.payments[paymentIndex], ...updates };
      this.saveToLocalStorage();
      return this.payments[paymentIndex];
    }
    return null;
  }

  getPaymentsByResident(residentId: string): Payment[] {
    return this.payments.filter(payment => payment.residentId === residentId);
  }

  getAllPayments(): Payment[] {
    return [...this.payments];
  }

  getCurrentMonthPayments(): Payment[] {
    const currentMonth = new Date().toLocaleString('default', { month: 'long' });
    const currentYear = new Date().getFullYear();
    return this.payments.filter(payment => 
      payment.month === currentMonth && payment.year === currentYear
    );
  }

  getRecentActivities(limit: number = 5): Array<{
    id: string;
    type: 'payment' | 'issue' | 'resident';
    title: string;
    description: string;
    timestamp: Date;
    residentName?: string;
  }> {
    const activities: Array<{
      id: string;
      type: 'payment' | 'issue' | 'resident';
      title: string;
      description: string;
      timestamp: Date;
      residentName?: string;
    }> = [];

    // Add recent payments
    this.payments
      .sort((a, b) => {
        const dateA = (a as any).datePaidObj || new Date(a.datePaid);
        const dateB = (b as any).datePaidObj || new Date(b.datePaid);
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, limit)
      .forEach(payment => {
        const resident = this.getUserById(payment.residentId);
        activities.push({
          id: `payment-${payment.id}`,
          type: 'payment',
          title: 'Payment Received',
          description: `${resident?.name || 'Unknown'} paid ₹${payment.paidAmount.toLocaleString()} for ${payment.month} ${payment.year}`,
          timestamp: (payment as any).datePaidObj || new Date(payment.datePaid),
          residentName: resident?.name,
        });
      });

    // Add recent issues
    this.issues
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit)
      .forEach(issue => {
        const resident = this.getUserById(issue.residentId);
        activities.push({
          id: `issue-${issue.id}`,
          type: 'issue',
          title: 'New Issue Reported',
          description: `${resident?.name || 'Unknown'} reported: ${issue.title}`,
          timestamp: issue.createdAt,
          residentName: resident?.name,
        });
      });

    // Add recent residents
    this.users
      .filter(user => user.role === 'resident')
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit)
      .forEach(resident => {
        activities.push({
          id: `resident-${resident.id}`,
          type: 'resident',
          title: 'New Resident Added',
          description: `${resident.name} joined room ${resident.roomNumber || 'N/A'}`,
          timestamp: resident.createdAt,
          residentName: resident.name,
        });
      });

    // Sort all activities by timestamp (most recent first) and limit
    return activities
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  // Issue management
  addIssue(issue: Omit<Issue, 'id' | 'createdAt' | 'updatedAt'>): Issue {
    const newIssue: Issue = {
      ...issue,
      id: `issue-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.issues.push(newIssue);
    this.saveToLocalStorage();
    return newIssue;
  }

  updateIssue(id: string, updates: Partial<Issue>): Issue | null {
    const issueIndex = this.issues.findIndex(issue => issue.id === id);
    if (issueIndex !== -1) {
      this.issues[issueIndex] = { ...this.issues[issueIndex], ...updates, updatedAt: new Date() };
      this.saveToLocalStorage();
      return this.issues[issueIndex];
    }
    return null;
  }

  getIssuesByResident(residentId: string): Issue[] {
    return this.issues.filter(issue => issue.residentId === residentId);
  }

  getAllIssues(): Issue[] {
    return [...this.issues];
  }

  // Invitation management
  addInvitation(invitation: Omit<Invitation, 'id' | 'createdAt'>): Invitation {
    const newInvitation: Invitation = {
      ...invitation,
      id: `invitation-${Date.now()}`,
      createdAt: new Date(),
    };
    this.invitations.push(newInvitation);
    this.saveToLocalStorage();
    return newInvitation;
  }

  updateInvitation(id: string, updates: Partial<Invitation>): Invitation | null {
    const invitationIndex = this.invitations.findIndex(inv => inv.id === id);
    if (invitationIndex !== -1) {
      this.invitations[invitationIndex] = { ...this.invitations[invitationIndex], ...updates };
      this.saveToLocalStorage();
      return this.invitations[invitationIndex];
    }
    return null;
  }

  getInvitationByCode(code: string): Invitation | undefined {
    return this.invitations.find(inv => inv.invitationCode === code);
  }

  getAllInvitations(): Invitation[] {
    return [...this.invitations];
  }

  // Statistics
  getStats() {
    const totalResidents = this.getResidents().length;
    const totalRooms = this.rooms.length;
    const occupiedRooms = this.rooms.filter(room => room.status === 'occupied').length;
    const availableRooms = totalRooms - occupiedRooms;
    const totalCapacity = this.rooms.reduce((sum, room) => sum + room.capacity, 0);
    const totalOccupancy = this.rooms.reduce((sum, room) => sum + room.currentOccupancy, 0);
    
    const totalPayments = this.payments.reduce((sum, payment) => sum + payment.amount, 0);
    const paidAmount = this.payments.reduce((sum, payment) => sum + payment.paidAmount, 0);
    const unpaidAmount = totalPayments - paidAmount;
    
    return {
      totalResidents,
      totalRooms,
      occupiedRooms,
      availableRooms,
      totalCapacity,
      totalOccupancy,
      occupancyRate: totalCapacity > 0 ? ((totalOccupancy / totalCapacity) * 100).toFixed(1) : '0',
      totalPayments,
      paidAmount,
      unpaidAmount,
      paymentRate: totalPayments > 0 ? ((paidAmount / totalPayments) * 100).toFixed(1) : '0',
    };
  }

  // Persistence
  private saveToLocalStorage() {
    const data = {
      users: this.users,
      rooms: this.rooms,
      payments: this.payments,
      issues: this.issues,
      invitations: this.invitations,
    };
    localStorage.setItem('hostelhub_data', JSON.stringify(data));
  }

  private loadFromLocalStorage() {
    const data = localStorage.getItem('hostelhub_data');
    if (data) {
      try {
        const parsed = JSON.parse(data);
        this.users = parsed.users || [];
        this.rooms = parsed.rooms || [];
        this.payments = parsed.payments || [];
        this.issues = parsed.issues || [];
        this.invitations = parsed.invitations || [];
        
        // Convert date strings back to Date objects for all entities
        this.users = this.users.map(user => ({
          ...user,
          createdAt: new Date(user.createdAt),
          updatedAt: new Date(user.updatedAt),
          lastLogin: user.lastLogin ? new Date(user.lastLogin) : undefined,
        }));
        
        this.rooms = this.rooms.map(room => room); // Rooms don't have date fields
        
        this.payments = this.payments.map(payment => ({
          ...payment,
          // Keep dates as strings for storage, but create Date objects for calculations
          datePaidObj: payment.datePaid ? new Date(payment.datePaid) : new Date(),
          dueDateObj: payment.dueDate ? new Date(payment.dueDate) : new Date(),
        }));
        
        this.issues = this.issues.map(issue => ({
          ...issue,
          createdAt: new Date(issue.createdAt),
          updatedAt: new Date(issue.updatedAt),
          resolvedAt: issue.resolvedAt ? new Date(issue.resolvedAt) : undefined,
        }));
        
        this.invitations = this.invitations.map(invitation => ({
          ...invitation,
          createdAt: new Date(invitation.createdAt),
          expiresAt: new Date(invitation.expiresAt),
          acceptedAt: invitation.acceptedAt ? new Date(invitation.acceptedAt) : undefined,
        }));
        
        console.log('Data loaded from localStorage:', {
          users: this.users.length,
          rooms: this.rooms.length,
          payments: this.payments.length,
          issues: this.issues.length,
          invitations: this.invitations.length,
        });
      } catch (error) {
        console.error('Error loading data from localStorage:', error);
        // If loading fails, initialize with fresh data
        this.initializeData();
      }
    } else {
      // No data in localStorage, initialize with fresh data
      console.log('No data found in localStorage, initializing fresh data');
      this.initializeData();
    }
  }

  // Re-initialize data (for debugging)
  reinitializeData() {
    this.initializeData();
    this.saveToLocalStorage();
    console.log('DataStore reinitialized with fresh data');
  }

  // Singleton instance
  private static instance: DataStore;

  static getInstance(): DataStore {
    if (!DataStore.instance) {
      DataStore.instance = new DataStore();
      DataStore.instance.loadFromLocalStorage();
      
      // If no residents exist, ensure sample data is loaded
      if (DataStore.instance.getResidents().length === 0) {
        console.log('No residents found, reinitializing data...');
        DataStore.instance.initializeData();
      }
    }
    return DataStore.instance;
  }
}

export const dataStore = DataStore.getInstance();
