import React, { useState, useMemo } from 'react';
import { useGym } from '../context/GymContext';
import { 
  Users, 
  Clock, 
  AlertCircle, 
  CalendarCheck, 
  Search, 
  MessageSquare, 
  Eye, 
  RefreshCw, 
  CreditCard,
  CheckCircle2,
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import { getMemberStatus, getTodayDateString, formatDate } from '../utils/dateUtils';
import { generateExpiryWhatsAppUrl, generateDueWhatsAppUrl } from '../utils/whatsappUtils';

export default function Dashboard() {
  const { 
    members, 
    settings, 
    attendance, 
    setActiveTab, 
    setIsAddModalOpen, 
    setEditingMember,
    setSelectedMember, 
    setIsDetailsModalOpen,
    setIsPaymentModalOpen,
    setPaymentTargetMember
  } = useGym();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'active', 'expiring', 'expired', 'dues'

  const today = getTodayDateString();
  const todayAttendanceList = attendance[today] || [];

  // Compute KPI metrics
  const metrics = useMemo(() => {
    let activeCount = 0;
    let expiringCount = 0;
    let expiredCount = 0;
    let totalDueAmount = 0;
    let totalRevenue = 0;

    members.forEach(member => {
      const status = getMemberStatus(member.endDate);
      if (status.type === 'active') activeCount++;
      if (status.type === 'expiring') expiringCount++;
      if (status.type === 'expired') expiredCount++;
      
      const due = Number(member.dueAmount || 0);
      if (due > 0) totalDueAmount += due;

      const paid = Number(member.paidAmount || 0);
      totalRevenue += paid;
    });

    return {
      totalMembers: members.length,
      activeCount,
      expiringCount,
      expiredCount,
      totalDueAmount,
      totalRevenue,
      todayCheckIns: todayAttendanceList.length,
    };
  }, [members, todayAttendanceList]);

  // Filtered members list for quick search
  const filteredMembers = useMemo(() => {
    return members.filter(member => {
      const matchSearch = 
        member.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.phone?.includes(searchTerm) ||
        member.id?.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchSearch) return false;

      const status = getMemberStatus(member.endDate);
      if (statusFilter === 'active') return status.type === 'active';
      if (statusFilter === 'expiring') return status.type === 'expiring';
      if (statusFilter === 'expired') return status.type === 'expired';
      if (statusFilter === 'dues') return Number(member.dueAmount || 0) > 0;

      return true;
    });
  }, [members, searchTerm, statusFilter]);

  // Urgent expiring members (expires in <= 7 days or already expired)
  const urgentFollowUps = useMemo(() => {
    return members.filter(m => {
      const status = getMemberStatus(m.endDate);
      return status.type === 'expiring' || status.type === 'expired' || Number(m.dueAmount || 0) > 0;
    }).slice(0, 5);
  }, [members]);

  const handleOpenMemberDetails = (member) => {
    setSelectedMember(member);
    setIsDetailsModalOpen(true);
  };

  const handleOpenPayment = (member) => {
    setPaymentTargetMember(member);
    setIsPaymentModalOpen(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 4 Top KPI Metric Cards (Soft Linear Gradient) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '16px',
      }}>
        {/* Card 1: Active Members */}
        <div className="card" style={{ padding: '20px', background: 'var(--grad-card-header)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Active Members
            </span>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--status-active-bg)',
              color: 'var(--status-active-text)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid var(--status-active-border)'
            }}>
              <Users size={18} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '28px', fontWeight: 700, color: 'var(--text-primary)' }}>
              {metrics.activeCount}
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              of {metrics.totalMembers} total
            </span>
          </div>
        </div>

        {/* Card 2: Expiring Soon */}
        <div className="card" style={{ padding: '20px', background: 'var(--grad-card-header)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Expiring in 7 Days
            </span>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--status-expiring-bg)',
              color: 'var(--status-expiring-text)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid var(--status-expiring-border)'
            }}>
              <Clock size={18} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '28px', fontWeight: 700, color: metrics.expiringCount > 0 ? 'var(--status-expiring-text)' : 'var(--text-primary)' }}>
              {metrics.expiringCount}
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              need renewal notice
            </span>
          </div>
        </div>

        {/* Card 3: Pending Dues */}
        <div className="card" style={{ padding: '20px', background: 'var(--grad-card-header)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Pending Dues
            </span>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--status-due-bg)',
              color: 'var(--status-due-text)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid var(--status-due-border)'
            }}>
              <AlertCircle size={18} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '28px', fontWeight: 700, color: metrics.totalDueAmount > 0 ? 'var(--status-due-text)' : 'var(--text-primary)' }}>
              {settings.currency}{metrics.totalDueAmount.toLocaleString()}
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              to collect
            </span>
          </div>
        </div>

        {/* Card 4: Today's Attendance */}
        <div className="card" style={{ padding: '20px', background: 'var(--grad-card-header)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Today's Attendance
            </span>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--brand-light)',
              color: 'var(--brand-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid var(--border-light)'
            }}>
              <CalendarCheck size={18} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '28px', fontWeight: 700, color: 'var(--text-primary)' }}>
              {metrics.todayCheckIns}
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              checked in today
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Urgent Action Center + Member Directory Table */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '24px',
        alignItems: 'start',
      }}>
        
        {/* Left Column (Main Directory & Search) */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div className="card-header-gradient" style={{ flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Member Directory
              </h2>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Quick search, renewal tracking & payment dues
              </p>
            </div>

            {/* Status Filter Tabs */}
            <div style={{ display: 'flex', gap: '4px', background: 'var(--bg-app)', padding: '3px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
              {[
                { id: 'all', label: 'All' },
                { id: 'active', label: 'Active' },
                { id: 'expiring', label: 'Expiring' },
                { id: 'expired', label: 'Expired' },
                { id: 'dues', label: 'Has Dues' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  style={{
                    padding: '4px 10px',
                    fontSize: '12px',
                    fontWeight: 600,
                    borderRadius: 'var(--radius-sm)',
                    border: 'none',
                    cursor: 'pointer',
                    background: statusFilter === tab.id ? '#ffffff' : 'transparent',
                    color: statusFilter === tab.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                    boxShadow: statusFilter === tab.id ? 'var(--shadow-xs)' : 'none',
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar */}
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-light)', background: '#ffffff' }}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search by member name, phone number, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input"
                style={{ paddingLeft: '38px', height: '40px' }}
              />
            </div>
          </div>

          {/* Members Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: 'var(--bg-app)', borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  <th style={{ padding: '12px 16px' }}>Member</th>
                  <th style={{ padding: '12px 16px' }}>Plan</th>
                  <th style={{ padding: '12px 16px' }}>Expiry</th>
                  <th style={{ padding: '12px 16px' }}>Status</th>
                  <th style={{ padding: '12px 16px' }}>Due</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No members found matching your search.
                    </td>
                  </tr>
                ) : (
                  filteredMembers.map(member => {
                    const status = getMemberStatus(member.endDate);
                    const whatsappUrl = status.type === 'expired' || status.type === 'expiring'
                      ? generateExpiryWhatsAppUrl(member, settings)
                      : Number(member.dueAmount || 0) > 0 
                        ? generateDueWhatsAppUrl(member, settings)
                        : '';

                    return (
                      <tr 
                        key={member.id} 
                        style={{ borderBottom: '1px solid var(--border-subtle)', transition: 'background 0.1s ease' }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        {/* Name & Phone */}
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                            {member.name}
                          </div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                            {member.phone} • {member.id}
                          </div>
                        </td>

                        {/* Plan */}
                        <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>
                          {member.planName || 'Standard'}
                        </td>

                        {/* Expiry Date */}
                        <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>
                          {formatDate(member.endDate)}
                        </td>

                        {/* Status Badge */}
                        <td style={{ padding: '12px 16px' }}>
                          <span className={`badge ${status.badgeClass}`}>
                            {status.label}
                          </span>
                        </td>

                        {/* Due Amount */}
                        <td style={{ padding: '12px 16px' }}>
                          {Number(member.dueAmount || 0) > 0 ? (
                            <button
                              onClick={() => handleOpenPayment(member)}
                              className="badge badge-due"
                              style={{ cursor: 'pointer', border: '1px solid var(--status-due-border)' }}
                              title="Click to record due payment"
                            >
                              {settings.currency}{member.dueAmount} due
                            </button>
                          ) : (
                            <span style={{ color: 'var(--status-active-text)', fontSize: '12px', fontWeight: 600 }}>
                              Paid
                            </span>
                          )}
                        </td>

                        {/* Row Actions */}
                        <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            {/* 1-Click WhatsApp reminder */}
                            {whatsappUrl && (
                              <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-icon"
                                style={{ color: '#16a34a' }}
                                title="Send WhatsApp Expiry/Due Reminder"
                              >
                                <MessageSquare size={16} />
                              </a>
                            )}

                            {/* View details */}
                            <button
                              onClick={() => handleOpenMemberDetails(member)}
                              className="btn-icon"
                              title="View Member Profile & History"
                            >
                              <Eye size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Follow-up & Action Center */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Urgent Action / Expiry Box */}
          <div className="card">
            <div className="card-header-gradient">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={16} style={{ color: 'var(--status-expiring-text)' }} />
                <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Action Center
                </h3>
              </div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Follow-ups
              </span>
            </div>

            <div style={{ padding: '16px' }}>
              {urgentFollowUps.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px 12px', color: 'var(--status-active-text)' }}>
                  <CheckCircle2 size={24} style={{ margin: '0 auto 8px', display: 'block' }} />
                  <p style={{ fontSize: '13px', fontWeight: 600 }}>All memberships are up to date!</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {urgentFollowUps.map(m => {
                    const status = getMemberStatus(m.endDate);
                    const whatsappUrl = status.type === 'expired' || status.type === 'expiring'
                      ? generateExpiryWhatsAppUrl(m, settings)
                      : generateDueWhatsAppUrl(m, settings);

                    return (
                      <div 
                        key={m.id}
                        style={{
                          padding: '12px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-light)',
                          background: 'var(--bg-app)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>
                            {m.name}
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {m.planName} • {status.label}
                            {Number(m.dueAmount || 0) > 0 && ` • ${settings.currency}${m.dueAmount} due`}
                          </div>
                        </div>

                        {whatsappUrl && (
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '5px 10px', fontSize: '12px', color: '#16a34a' }}
                            title="Open WhatsApp chat"
                          >
                            <MessageSquare size={13} />
                            <span>Remind</span>
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Quick Help / Portability Card */}
          <div className="card" style={{ padding: '16px', background: 'var(--grad-surface)' }}>
            <h4 style={{ fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: 'var(--text-primary)' }}>
              🔒 100% Offline & Private
            </h4>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: 1.4 }}>
              All member records, attendance logs, and financial records are stored securely on this computer. 
            </p>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                onClick={() => setActiveTab('attendance')} 
                className="btn btn-secondary btn-sm"
                style={{ flex: 1 }}
              >
                Today's Check-in
              </button>
              <button 
                onClick={() => {
                  setEditingMember(null);
                  setIsAddModalOpen(true);
                }} 
                className="btn btn-primary btn-sm"
                style={{ flex: 1 }}
              >
                + Add Member
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
