# HostelHUB - Hostel Management System

A modern web application for managing hostel operations including resident management, payments, room allocation, and reporting.

## 🚀 Quick Start

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd HostelHUB
```

2. Install dependencies:
```bash
cd client
npm install
```

3. Start the application:
```bash
npm start
```

4. Open your browser and navigate to `http://localhost:3000`

## 📱 Features

### For Owners
- **Dashboard**: Overview with real-time statistics
- **Resident Management**: Add, edit, and manage residents
- **Room Management**: Track room availability and occupancy
- **Payment Management**: Monitor all resident payments
- **Invitations**: Generate invitation codes for new residents
- **Reports**: Comprehensive financial and operational reports

### For Residents
- **Dashboard**: Personal overview with payment status
- **My Room**: View room details and facilities
- **Hostel Info**: Rules and facilities information
- **Issues**: Report and track maintenance issues
- **Payments**: View payment history and make payments

## 🔐 Login Credentials

### Owner Account
- **Email**: `owner@hostelhub.com`
- **Password**: `password123`

### Sample Resident Accounts
- **Email**: `anand@example.com` (Password: `password123`)
- **Email**: `priya@example.com` (Password: `password123`)

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Material-UI
- **State Management**: React Context API
- **Routing**: React Router
- **Data Storage**: LocalStorage with in-memory fallback
- **Styling**: Material-UI components and custom CSS

## 📁 Project Structure

```
client/
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── Auth/         # Authentication components
│   │   ├── Dashboard/     # Main dashboard components
│   │   ├── UI/           # UI components
│   │   └── Sidebar.tsx
│   ├── contexts/          # React contexts
│   │   └── AuthContext.tsx
│   ├── pages/             # Page components
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── Residents.tsx
│   │   ├── Rooms.tsx
│   │   ├── Reports.tsx
│   │   └── PaymentsEnhanced.tsx
│   ├── store/             # Data management
│   │   └── dataStore.ts
│   └── App.tsx           # Main application component
```

## 🎯 Key Features

- **Real-time Updates**: All data updates instantly
- **Data Persistence**: Data survives page refreshes
- **Responsive Design**: Works on all devices
- **Role-Based Access**: Different features for owners and residents
- **Payment Processing**: Complete payment management system
- **Issue Tracking**: Report and resolve maintenance issues
- **Invitation System**: Generate codes for new residents

## 📊 Reports

- **Payment Statistics**: Track monthly revenue and payment rates
- **Room Analytics**: Monitor occupancy and availability
- **Resident Overview**: Complete resident management reports

## 🔧 Development

### Available Scripts

```bash
npm start          # Start development server
npm run build        # Build for production
npm test           # Run tests
npm run lint        # Check code quality
```

### Environment Variables

Create a `.env` file in the root directory:

```env
REACT_APP_API_URL=http://localhost:3001
REACT_APP_ENV=development
```

## 📝 License

This project is licensed under the MIT License.

## 🤝 Support

For support or questions, please contact the development team or create an issue in the repository.

---

**Built with ❤️ for hostel management**
