import React, { useState } from 'react';
import { useGym } from '../context/GymContext';
import { 
  X, 
  Phone, 
  Calendar, 
  CreditCard, 
  User, 
  Edit3, 
  Trash2, 
  Printer, 
  MessageSquare, 
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { getMemberStatus, formatDate, getTodayDateString, addDays } from '../utils/dateUtils';
import { generateExpiryWhatsAppUrl, generateDueWhatsAppUrl } from '../utils/whatsappUtils';

export default function MemberDetailsModal() {
  const { 
    selectedMember, 
    setSelectedMember, 
    isDetailsModalOpen, 
    setIsDetailsModalOpen,
    settings,
    plans,
    deleteMember,
    setEditingMember,
    setIsAddModalOpen,
    setReceiptMember,
    setIsReceiptModalOpen,
    renewMembership,
    recordDuePayment
  } = useGym();

  const [isRenewing, setIsRenewing] = useState(false);
  const [selectedRenewPlan, setSelectedRenewPlan] = useState(plans[0]?.id || '');
  const [renewPaidAmount, setRenewPaidAmount] = useState(plans[0]?.price || 1500);

  const [isPayingDue, setIsPayingDue] = useState(false);
  const [duePayAmount, setDuePayAmount] = useState('');

  if (!isDetailsModalOpen || !selectedMember) return null;

  const status = getMemberStatus(selectedMember.endDate);
  const expiryWhatsApp = generateExpiryWhatsAppUrl(selectedMember, settings);
  const dueWhatsApp = generateDueWhatsAppUrl(selectedMember, settings);

  const handleEdit = () => {
    setEditingMember(selectedMember);
    setIsDetailsModalOpen(false);
    setIsAddModalOpen(true);
  };

  const handlePrint = () => {
    setReceiptMember(selectedMember);
    setIsReceiptModalOpen(true);
  };

  const handleExecuteRenew = (e) => {
    e.preventDefault();
    const plan = plans.find(p => p.id === selectedRenewPlan);
    if (!plan) return;

    renewMembership(
      selectedMember.id,
      plan.id,
      plan.durationDays,
      plan.name,
      plan.price,
      Number(renewPaidAmount),
      'Cash'
    );

    setIsRenewing(false);
    alert('Membership renewed successfully!');
  };

  const handleExecuteDuePay = (e) => {
    e.preventDefault();
    const payAmt = Number(duePayAmount);
    if (!payAmt || payAmt <= 0) return;

    recordDuePayment(selectedMember.id, payAmt);
    setIsPayingDue(false);
    setDuePayAmount('');
    alert('Payment recorded successfully!');
  };

  return (
    <div className="modal-overlay" onClick={() => setIsDetailsModalOpen(false)}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px' }}>
        
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--brand-primary)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '16px'
            }}>
              {selectedMember.name.charAt(0)}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 style={{ fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {selectedMember.name}
                </h3>
                <span className={`badge ${status.badgeClass}`}>
                  {status.label}
                </span>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                {selectedMember.id} • Joined on {formatDate(selectedMember.joinDate)}
              </p>
            </div>
          </div>
          <button onClick={() => setIsDetailsModalOpen(false)} className="btn-icon">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Quick Action Buttons */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            padding: '12px',
            background: 'var(--bg-app)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-light)'
          }}>
            {/* WhatsApp */}
            {(expiryWhatsApp || dueWhatsApp) && (
              <a
                href={status.type === 'expired' || status.type === 'expiring' ? expiryWhatsApp : dueWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
                style={{ color: '#16a34a' }}
              >
                <MessageSquare size={14} />
                <span>WhatsApp Notice</span>
              </a>
            )}

            {/* Print Receipt */}
            <button onClick={handlePrint} className="btn btn-secondary btn-sm">
              <Printer size={14} />
              <span>Print Receipt</span>
            </button>

            {/* Renew Plan Toggle */}
            <button onClick={() => { setIsRenewing(!isRenewing); setIsPayingDue(false); }} className="btn btn-secondary btn-sm">
              <RefreshCw size={14} />
              <span>Renew Plan</span>
            </button>

            {/* Edit */}
            <button onClick={handleEdit} className="btn btn-secondary btn-sm">
              <Edit3 size={14} />
              <span>Edit</span>
            </button>

            {/* Delete */}
            <button onClick={() => deleteMember(selectedMember.id)} className="btn btn-danger btn-sm" style={{ marginLeft: 'auto' }}>
              <Trash2 size={14} />
            </button>
          </div>

          {/* Inline Renew Membership Box */}
          {isRenewing && (
            <form onSubmit={handleExecuteRenew} style={{
              padding: '16px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--grad-card-header)',
              border: '1px solid var(--border-light)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}>
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Renew Membership
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Select Plan</label>
                  <select
                    className="form-select"
                    value={selectedRenewPlan}
                    onChange={(e) => {
                      setSelectedRenewPlan(e.target.value);
                      const p = plans.find(plan => plan.id === e.target.value);
                      if (p) setRenewPaidAmount(p.price);
                    }}
                  >
                    {plans.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({settings.currency}{p.price} - {p.durationDays}d)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Paid Amount ({settings.currency})</label>
                  <input
                    type="number"
                    className="form-input"
                    value={renewPaidAmount}
                    onChange={(e) => setRenewPaidAmount(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" onClick={() => setIsRenewing(false)} className="btn btn-secondary btn-sm">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Confirm Renewal
                </button>
              </div>
            </form>
          )}

          {/* Inline Pay Due Box */}
          {isPayingDue && (
            <form onSubmit={handleExecuteDuePay} style={{
              padding: '16px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--status-due-bg)',
              border: '1px solid var(--status-due-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}>
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--status-due-text)' }}>
                Collect Outstanding Balance
              </h4>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Amount Paying Now ({settings.currency})</label>
                <input
                  type="number"
                  max={selectedMember.dueAmount}
                  placeholder={`Max: ${selectedMember.dueAmount}`}
                  className="form-input"
                  value={duePayAmount}
                  onChange={(e) => setDuePayAmount(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" onClick={() => setIsPayingDue(false)} className="btn btn-secondary btn-sm">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Record Payment
                </button>
              </div>
            </form>
          )}

          {/* 2-Column Info Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            
            {/* Membership Details */}
            <div className="card" style={{ padding: '16px' }}>
              <h4 style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>
                Current Plan Details
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Plan:</span>
                  <span style={{ fontWeight: 600 }}>{selectedMember.planName || 'Standard'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Start Date:</span>
                  <span style={{ fontWeight: 600 }}>{formatDate(selectedMember.startDate)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Expiry Date:</span>
                  <span style={{ fontWeight: 600 }}>{formatDate(selectedMember.endDate)}</span>
                </div>
              </div>
            </div>

            {/* Financial Details */}
            <div className="card" style={{ padding: '16px' }}>
              <h4 style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>
                Financial Summary
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Total Fee:</span>
                  <span style={{ fontWeight: 600 }}>{settings.currency}{selectedMember.totalAmount || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Amount Paid:</span>
                  <span style={{ fontWeight: 600, color: 'var(--status-active-text)' }}>
                    {settings.currency}{selectedMember.paidAmount || 0}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Due Balance:</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontWeight: 700, color: Number(selectedMember.dueAmount || 0) > 0 ? 'var(--status-due-text)' : 'inherit' }}>
                      {settings.currency}{selectedMember.dueAmount || 0}
                    </span>
                    {Number(selectedMember.dueAmount || 0) > 0 && !isPayingDue && (
                      <button 
                        onClick={() => { setIsPayingDue(true); setDuePayAmount(selectedMember.dueAmount); }} 
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '2px 6px', fontSize: '11px' }}
                      >
                        Pay
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Personal Info & Remarks */}
          <div className="card" style={{ padding: '16px' }}>
            <h4 style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>
              Member Profile
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', fontSize: '13px', marginBottom: '12px' }}>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block' }}>Mobile</span>
                <span style={{ fontWeight: 600 }}>{selectedMember.phone}</span>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block' }}>Gender / Age</span>
                <span style={{ fontWeight: 600 }}>{selectedMember.gender || '-'} ({selectedMember.age || '-'} yrs)</span>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block' }}>Payment Mode</span>
                <span style={{ fontWeight: 600 }}>{selectedMember.paymentMode || 'Cash'}</span>
              </div>
            </div>

            {selectedMember.notes && (
              <div style={{ marginTop: '8px', padding: '10px', background: 'var(--bg-app)', borderRadius: 'var(--radius-sm)', fontSize: '12px' }}>
                <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Remarks: </span>
                <span>{selectedMember.notes}</span>
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button onClick={() => setIsDetailsModalOpen(false)} className="btn btn-secondary">
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
