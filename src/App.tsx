import React, { useState, useEffect } from 'react';
import { getSavedAuth, clearAuth, api } from './services/api.js';
import { User } from './types.js';

// Import Screens
import Login from './pages/Login.js';
import Sidebar from './components/Sidebar.js';
import Header from './components/Header.js';
import Dashboard from './pages/Dashboard.js';
import Patients from './pages/Patients.js';
import PatientProfile from './pages/PatientProfile.js';
import Appointments from './pages/Appointments.js';
import FollowUps from './pages/FollowUps.js';
import Inventory from './pages/Inventory.js';
import Reports from './pages/Reports.js';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activePatientId, setActivePatientId] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);

  // Badge notification counts
  const [lowStockCount, setLowStockCount] = useState(0);
  const [upcomingFollowUpsCount, setUpcomingFollowUpsCount] = useState(0);
  const [appointmentsTodayCount, setAppointmentsTodayCount] = useState(0);

  // Load and resolve authentication state
  useEffect(() => {
    const auth = getSavedAuth();
    if (auth && auth.user) {
      setUser(auth.user);
    }
  }, []);

  // Update real-time counts from server
  const loadBadgeIndicators = async () => {
    if (!user) return;
    try {
      const analytics = await api.getAnalytics();
      setLowStockCount(analytics.stats.lowStockCount);
      setUpcomingFollowUpsCount(analytics.stats.followupsToday);
      setAppointmentsTodayCount(analytics.stats.appointmentsToday);
    } catch (err) {
      console.warn("Unable to sync indicators", err);
    }
  };

  useEffect(() => {
    loadBadgeIndicators();
  }, [user, activeTab, activePatientId]);

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    setActiveTab('dashboard');
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    clearAuth();
  };

  // Navigates directly to a patient profile
  const handleSelectPatient = (patientId: string) => {
    setActivePatientId(patientId);
  };

  // Render the currently active Workspace page
  const renderContentPage = () => {
    if (activePatientId) {
      return (
        <PatientProfile 
          patientId={activePatientId} 
          onBack={() => setActivePatientId(null)} 
          darkMode={darkMode}
        />
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            onNavigate={(tab) => {
              setActiveTab(tab);
              setActivePatientId(null);
            }} 
            onSelectPatient={handleSelectPatient}
            onRefreshMetrics={loadBadgeIndicators}
            darkMode={darkMode}
          />
        );
      case 'patients':
        return (
          <Patients 
            onSelectedPatient={handleSelectPatient} 
            userRole={user?.role || 'Assistant'}
            darkMode={darkMode}
          />
        );
      case 'appointments':
        return (
          <Appointments 
            darkMode={darkMode}
            onRefreshBadge={loadBadgeIndicators}
          />
        );
      case 'followups':
        return (
          <FollowUps 
            darkMode={darkMode}
          />
        );
      case 'inventory':
        return (
          <Inventory 
            darkMode={darkMode}
            onRefreshBadge={loadBadgeIndicators}
          />
        );
      case 'reports':
        return (
          <Reports 
            darkMode={darkMode}
            onRefreshMetrics={loadBadgeIndicators}
          />
        );
      default:
        return (
          <div className="p-8 text-center text-slate-400">Section details coming soon...</div>
        );
    }
  };

  // If not logged in, display the greeting verification portal
  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className={`flex h-screen w-screen overflow-hidden ${darkMode ? 'dark bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-700'}`}>
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activePatientId ? '' : activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setActivePatientId(null);
        }}
        user={user}
        onUpdateUser={setUser}
        onLogout={handleLogout}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        lowStockCount={lowStockCount}
        upcomingFollowUpsCount={upcomingFollowUpsCount}
      />

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <Header 
          title={activePatientId ? 'Patient Clinical Case File' : activeTab === 'dashboard' ? 'Practice Command' : activeTab}
          onSelectPatient={handleSelectPatient}
          lowStockCount={lowStockCount}
          appointmentsTodayCount={appointmentsTodayCount}
          darkMode={darkMode}
        />

        {/* Dynamic page container */}
        <main className={`flex-1 overflow-hidden flex flex-col ${darkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
          {renderContentPage()}
        </main>
      </div>
    </div>
  );
}
