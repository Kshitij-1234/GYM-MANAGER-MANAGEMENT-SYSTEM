import React, { useState, useMemo } from 'react';
import { useGym } from '../context/GymContext';
import { 
  Search, 
  UserPlus, 
  FileSpreadsheet, 
  MessageSquare, 
  Eye, 
  Edit3, 
  Trash2,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Upload
} from 'lucide-react';
import { getMemberStatus, formatDate } from '../utils/dateUtils';
import { exportMembersToCSV } from '../utils/storage';
import { generateExpiryWhatsAppUrl, generateDueWhatsAppUrl } from '../utils/whatsappUtils';

export default function MemberList() {
  const { 
    members, 
    settings, 
    setIsAddModalOpen, 
    setEditingMember, 
    setSelectedMember, 
    setIsDetailsModalOpen,
    setIsImportModalOpen,
    deleteMember 
  } = useGym();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  const filteredMembers = useMemo(() => {
    return members.filter(member => {
      const matchSearch = 
        member.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.phone?.includes(searchTerm) ||
        member.id?.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchSearch) return false;

      const status = getMemberStatus(member.endDate);
      if (filterType === 'active') return status.type === 'active';
      if (filterType === 'expiring') return status.type === 'expiring';
      if (filterType === 'expired') return status.type === 'expired';
      if (filterType === 'dues') return Number(member.dueAmount || 0) > 0;

      return true;
    });
  }, [members, searchTerm, filterType]);

  const handleOpenAdd = () => {
    setEditingMember(null);
    setIsAddModalOpen(true);
  };

  const handleOpenDetails = (member) => {
    setSelectedMember(member);
    setIsDetailsModalOpen(true);
  };

  const handleEdit = (member) => {
    setEditingMember(member);
    setIsAddModalOpen(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Header & Main Actions */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
            All Gym Members ({members.length})
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Manage member records, memberships, and payment history
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <button 
            onClick={() => setIsImportModalOpen(true)} 
            className="btn btn-secondary"
            title="Import members from Excel (.xlsx, .xls) or CSV"
          >
            <Upload size={16} />
            <span>Import Excel / CSV</span>
          </button>

          <button 
            onClick={() => exportMembersToCSV(members)} 
            className="btn btn-secondary"
            title="Download member spreadsheet (.csv)"
          >
            <FileSpreadsheet size={16} />
            <span>Export to Excel</span>
          </button>

          <button onClick={handleOpenAdd} className="btn btn-primary">
            <UserPlus size={16} />
            <span>+ Add New Member</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ padding: '16px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* Search */}
        <div style={{ position: 'relative', flex: 1, minWidth: '260px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search by name, phone, or member ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '38px' }}
          />
        </div>

        {/* Filter Pills */}
        <div style={{ display: 'flex', gap: '6px', background: 'var(--bg-app)', padding: '4px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
          {[
            { id: 'all', label: `All (${members.length})` },
            { id: 'active', label: 'Active' },
            { id: 'expiring', label: 'Expiring Soon' },
            { id: 'expired', label: 'Expired' },
            { id: 'dues', label: 'Has Dues' },
          ].map(pill => (
            <button
              key={pill.id}
              onClick={() => setFilterType(pill.id)}
              style={{
                padding: '5px 12px',
                fontSize: '12px',
                fontWeight: 600,
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                cursor: 'pointer',
                background: filterType === pill.id ? '#ffffff' : 'transparent',
                color: filterType === pill.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                boxShadow: filterType === pill.id ? 'var(--shadow-xs)' : 'none',
              }}
            >
              {pill.label}
            </button>
          ))}
        </div>

      </div>

      {/* Members Grid/Table Card */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: 'var(--bg-app)', borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontWeight: 600 }}>
                <th style={{ padding: '14px 18px' }}>Member</th>
                <th style={{ padding: '14px 18px' }}>Contact</th>
                <th style={{ padding: '14px 18px' }}>Plan</th>
                <th style={{ padding: '14px 18px' }}>Membership Validity</th>
                <th style={{ padding: '14px 18px' }}>Status</th>
                <th style={{ padding: '14px 18px' }}>Dues</th>
                <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No members found matching your criteria.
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
                      {/* Name & ID */}
                      <td style={{ padding: '14px 18px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '14px' }}>
                          {member.name}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                          {member.id} • {member.gender || 'Member'}
                        </div>
                      </td>

                      {/* Phone */}
                      <td style={{ padding: '14px 18px', color: 'var(--text-secondary)' }}>
                        <div style={{ fontFamily: 'var(--font-mono)' }}>{member.phone}</div>
                        {member.emergencyPhone && (
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Alt: {member.emergencyPhone}</div>
                        )}
                      </td>

                      {/* Plan */}
                      <td style={{ padding: '14px 18px', color: 'var(--text-secondary)', fontWeight: 500 }}>
                        {member.planName || 'Standard'}
                      </td>

                      {/* Validity Period */}
                      <td style={{ padding: '14px 18px', color: 'var(--text-secondary)' }}>
                        <div>{formatDate(member.startDate)} - {formatDate(member.endDate)}</div>
                      </td>

                      {/* Status */}
                      <td style={{ padding: '14px 18px' }}>
                        <span className={`badge ${status.badgeClass}`}>
                          {status.label}
                        </span>
                      </td>

                      {/* Dues */}
                      <td style={{ padding: '14px 18px' }}>
                        {Number(member.dueAmount || 0) > 0 ? (
                          <span className="badge badge-due">
                            {settings.currency}{member.dueAmount}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--status-active-text)', fontSize: '12px', fontWeight: 600 }}>
                            Paid
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          {whatsappUrl && (
                            <a
                              href={whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-icon"
                              style={{ color: '#16a34a' }}
                              title="Send WhatsApp Reminder"
                            >
                              <MessageSquare size={16} />
                            </a>
                          )}

                          <button
                            onClick={() => handleOpenDetails(member)}
                            className="btn-icon"
                            title="View Details & History"
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            onClick={() => handleEdit(member)}
                            className="btn-icon"
                            title="Edit Member"
                          >
                            <Edit3 size={16} />
                          </button>

                          <button
                            onClick={() => deleteMember(member.id)}
                            className="btn-icon"
                            style={{ color: 'var(--status-expired-text)' }}
                            title="Delete Member"
                          >
                            <Trash2 size={16} />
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

    </div>
  );
}
