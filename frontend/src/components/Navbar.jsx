import React from 'react';
import { useGym } from '../context/GymContext';
import { 
  Dumbbell, 
  Users, 
  CalendarCheck, 
  CreditCard, 
  Settings, 
  UserPlus, 
  Download, 
  RotateCcw,
  LayoutDashboard,
  FileText,
  HelpCircle,
  AlertTriangle,
  RefreshCw,
  Calendar,
  CheckCircle2
} from 'lucide-react';
import { exportFullBackupJSON } from '../utils/storage';
import { getTodayDateString, formatDate } from '../utils/dateUtils';

export default function Navbar() {
  const { 
    settings, 
    activeTab, 
    setActiveTab, 
    setIsAddModalOpen, 
    setEditingMember,
    clockWarning,
    isSyncingTime,
    timeSyncStatus,
    syncTimeWithInternet,
    setIsDateOverrideModalOpen
  } = useGym();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'members', label: 'Members', icon: Users },
    { id: 'invoices', label: 'Invoices', icon: FileText },
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
    { id: 'plans', label: 'Plans & Pricing', icon: CreditCard },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'help', label: 'Help & Guide', icon: HelpCircle },
  ];

  const handleOpenAddMember = () => {
    setEditingMember(null);
    setIsAddModalOpen(true);
  };

  const currentDateFormatted = formatDate(getTodayDateString());

  return (
    <header style={{
      background: '#ffffff',
      borderBottom: '1px solid var(--border-light)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    }}>
      {/* Clock Mismatch Warning Banner (Shown if PC date is in the past) */}
      {clockWarning && (
        <div style={{
          background: '#fff7ed',
          borderBottom: '1px solid #fed7aa',
          padding: '10px 24px',
          color: '#9a3412',
          fontSize: '13px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={16} style={{ color: '#c2410c' }} />
            <span>
              <strong>PC Clock Alert:</strong> Your computer date is set to <strong>{clockWarning.pcDate}</strong>, but your gym has records from <strong>{clockWarning.latestDbDate}</strong>.
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={syncTimeWithInternet}
              disabled={isSyncingTime}
              className="btn btn-secondary btn-sm"
              style={{ padding: '4px 10px', fontSize: '12px' }}
            >
              <RefreshCw size={13} className={isSyncingTime ? 'animate-spin' : ''} />
              <span>{isSyncingTime ? 'Syncing...' : 'Sync with Internet'}</span>
            </button>

            <button
              onClick={() => setIsDateOverrideModalOpen(true)}
              className="btn btn-primary btn-sm"
              style={{ padding: '4px 10px', fontSize: '12px' }}
            >
              <Calendar size={13} />
              <span>Set Date Manually</span>
            </button>
          </div>
        </div>
      )}

      {/* Time Sync Toast / Status */}
      {timeSyncStatus && (
        <div style={{
          background: timeSyncStatus.success ? '#ecfdf5' : '#fef2f2',
          borderBottom: `1px solid ${timeSyncStatus.success ? '#a7f3d0' : '#fecaca'}`,
          padding: '6px 24px',
          color: timeSyncStatus.success ? '#065f46' : '#991b1b',
          fontSize: '12px',
          fontWeight: 600,
          textAlign: 'center'
        }}>
          {timeSyncStatus.message}
        </div>
      )}

      <div style={{
        maxWidth: '1360px',
        margin: '0 auto',
        padding: '12px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        {/* Brand & Gym Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--brand-primary)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-xs)',
          }}>
            <Dumbbell size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2 }}>
              {settings.gymName || 'Apex Fitness'}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-muted)' }}>
              <span>{currentDateFormatted}</span>
              <span>•</span>
              <button 
                onClick={syncTimeWithInternet} 
                title="Sync time with internet"
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  color: 'var(--text-secondary)', 
                  cursor: 'pointer', 
                  padding: 0, 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '3px',
                  fontSize: '11px',
                  textDecoration: 'underline'
                }}
              >
                <RefreshCw size={11} className={isSyncingTime ? 'animate-spin' : ''} />
                <span>Sync Time</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          background: 'var(--bg-app)',
          padding: '4px',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-light)',
        }}>
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '7px 14px',
                  fontSize: '13px',
                  fontWeight: 600,
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  cursor: 'pointer',
                  background: isActive ? '#ffffff' : 'transparent',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  boxShadow: isActive ? 'var(--shadow-xs)' : 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Top Quick Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button 
            onClick={exportFullBackupJSON} 
            className="btn btn-secondary btn-sm"
            title="Download full database backup (.json)"
          >
            <Download size={15} />
            <span>Backup Data</span>
          </button>

          <button 
            onClick={handleOpenAddMember} 
            className="btn btn-primary btn-sm"
          >
            <UserPlus size={15} />
            <span>+ Add Member</span>
          </button>
        </div>
      </div>
    </header>
  );
}
