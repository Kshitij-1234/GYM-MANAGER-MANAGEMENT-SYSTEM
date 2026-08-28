import React, { useState, useMemo } from 'react';
import { useGym } from '../context/GymContext';
import { 
  CalendarCheck, 
  Search, 
  Check, 
  X, 
  UserCheck, 
  Clock, 
  Calendar as CalendarIcon,
  AlertCircle
} from 'lucide-react';
import { getTodayDateString, formatDate, getMemberStatus } from '../utils/dateUtils';

export default function AttendanceTracker() {
  const { members, attendance, toggleAttendance } = useGym();
  const [selectedDate, setSelectedDate] = useState(getTodayDateString());
  const [searchTerm, setSearchTerm] = useState('');

  const todayPresentIds = attendance[selectedDate] || [];

  const filteredMembers = useMemo(() => {
    return members.filter(m => 
      m.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.phone?.includes(searchTerm) ||
      m.id?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [members, searchTerm]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Header & Date Selector */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Daily Attendance Register
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            1-Click member check-in & daily workout log
          </p>
        </div>

        {/* Date Selector & Today's Count */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--bg-card)',
            padding: '6px 12px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-light)',
            boxShadow: 'var(--shadow-xs)'
          }}>
            <CalendarIcon size={16} style={{ color: 'var(--text-muted)' }} />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              style={{ border: 'none', background: 'transparent', outline: 'none', fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}
            />
          </div>

          <div style={{
            padding: '8px 16px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--status-active-bg)',
            border: '1px solid var(--status-active-border)',
            color: 'var(--status-active-text)',
            fontWeight: 700,
            fontSize: '13px',
          }}>
            {todayPresentIds.length} Checked In
          </div>
        </div>
      </div>

      {/* Check-in Quick Search & Grid */}
      <div className="card">
        
        {/* Search Bar */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-light)' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Type member name or phone to quickly check in..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '38px', height: '42px' }}
            />
          </div>
        </div>

        {/* Attendance List */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: 'var(--bg-app)', borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontWeight: 600 }}>
                <th style={{ padding: '14px 18px' }}>Member</th>
                <th style={{ padding: '14px 18px' }}>Plan</th>
                <th style={{ padding: '14px 18px' }}>Membership Status</th>
                <th style={{ padding: '14px 18px', textAlign: 'center' }}>Attendance for {formatDate(selectedDate)}</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No members found.
                  </td>
                </tr>
              ) : (
                filteredMembers.map(member => {
                  const isPresent = todayPresentIds.includes(member.id);
                  const status = getMemberStatus(member.endDate);

                  return (
                    <tr
                      key={member.id}
                      style={{ borderBottom: '1px solid var(--border-subtle)', transition: 'background 0.1s ease' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      {/* Name */}
                      <td style={{ padding: '14px 18px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {member.name}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                          {member.phone} • {member.id}
                        </div>
                      </td>

                      {/* Plan */}
                      <td style={{ padding: '14px 18px', color: 'var(--text-secondary)' }}>
                        {member.planName || 'Standard'}
                      </td>

                      {/* Status */}
                      <td style={{ padding: '14px 18px' }}>
                        <span className={`badge ${status.badgeClass}`}>
                          {status.label}
                        </span>
                      </td>

                      {/* Check-in Toggle Button */}
                      <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                        <button
                          onClick={() => toggleAttendance(selectedDate, member.id)}
                          className={isPresent ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                          style={{
                            minWidth: '120px',
                            background: isPresent ? 'var(--status-active-bg)' : '#ffffff',
                            color: isPresent ? 'var(--status-active-text)' : 'var(--text-secondary)',
                            borderColor: isPresent ? 'var(--status-active-border)' : 'var(--border-light)',
                          }}
                        >
                          {isPresent ? (
                            <>
                              <Check size={14} />
                              <span>Present</span>
                            </>
                          ) : (
                            <span>Mark Check-in</span>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
