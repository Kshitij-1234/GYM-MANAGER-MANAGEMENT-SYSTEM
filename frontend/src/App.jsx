import React from 'react';
import { GymProvider, useGym } from './context/GymContext';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import MemberList from './components/MemberList';
import InvoiceManager from './components/InvoiceManager';
import AttendanceTracker from './components/AttendanceTracker';
import PlanManager from './components/PlanManager';
import SettingsTab from './components/SettingsTab';
import HelpGuide from './components/HelpGuide';
import MemberModal from './components/MemberModal';
import MemberDetailsModal from './components/MemberDetailsModal';
import PaymentModal from './components/PaymentModal';
import ReceiptModal from './components/ReceiptModal';
import ImportModal from './components/ImportModal';
import DateOverrideModal from './components/DateOverrideModal';

function MainLayout() {
  const { activeTab } = useGym();

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'members' && <MemberList />}
        {activeTab === 'invoices' && <InvoiceManager />}
        {activeTab === 'attendance' && <AttendanceTracker />}
        {activeTab === 'plans' && <PlanManager />}
        {activeTab === 'settings' && <SettingsTab />}
        {activeTab === 'help' && <HelpGuide />}
      </main>

      {/* Persistent Modals */}
      <MemberModal />
      <MemberDetailsModal />
      <PaymentModal />
      <ReceiptModal />
      <ImportModal />
      <DateOverrideModal />
    </div>
  );
}

export default function App() {
  return (
    <GymProvider>
      <MainLayout />
    </GymProvider>
  );
}
