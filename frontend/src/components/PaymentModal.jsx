import React, { useState, useEffect } from 'react';
import { useGym } from '../context/GymContext';
import { X, CreditCard, Check, AlertCircle } from 'lucide-react';

export default function PaymentModal() {
  const { 
    isPaymentModalOpen, 
    setIsPaymentModalOpen, 
    paymentTargetMember, 
    recordDuePayment, 
    settings,
    setReceiptMember,
    setIsReceiptModalOpen
  } = useGym();

  const [payAmount, setPayAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash');

  useEffect(() => {
    if (paymentTargetMember) {
      setPayAmount(paymentTargetMember.dueAmount || '');
    }
  }, [paymentTargetMember, isPaymentModalOpen]);

  if (!isPaymentModalOpen || !paymentTargetMember) return null;

  const handleSubmit = (e, andPrint = false) => {
    e.preventDefault();
    const amount = Number(payAmount);
    if (!amount || amount <= 0) {
      alert('Please enter a valid payment amount.');
      return;
    }

    recordDuePayment(paymentTargetMember.id, amount);
    setIsPaymentModalOpen(false);

    if (andPrint) {
      const updatedMember = {
        ...paymentTargetMember,
        paidAmount: Number(paymentTargetMember.paidAmount || 0) + amount,
        dueAmount: Math.max(0, Number(paymentTargetMember.dueAmount || 0) - amount),
        paymentMode,
      };
      setReceiptMember(updatedMember);
      setIsReceiptModalOpen(true);
    }
  };

  return (
    <div className="modal-overlay" onClick={() => setIsPaymentModalOpen(false)}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px' }}>
        
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CreditCard size={18} style={{ color: 'var(--status-due-text)' }} />
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Collect Member Due
            </h3>
          </div>
          <button onClick={() => setIsPaymentModalOpen(false)} className="btn-icon">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            <div style={{ background: 'var(--status-due-bg)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--status-due-border)' }}>
              <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>
                {paymentTargetMember.name}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--status-due-text)', marginTop: '2px' }}>
                Total Pending Balance: <strong>{settings.currency}{paymentTargetMember.dueAmount}</strong>
              </div>
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Payment Amount ({settings.currency}) *</label>
              <input
                type="number"
                required
                min={1}
                max={paymentTargetMember.dueAmount}
                className="form-input"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Payment Mode</label>
              <select
                className="form-select"
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
              >
                <option value="Cash">Cash</option>
                <option value="UPI">UPI / GPay / PhonePe</option>
                <option value="Card">Credit/Debit Card</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </div>

          </div>

          <div className="modal-footer">
            <button type="button" onClick={() => setIsPaymentModalOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="button" onClick={(e) => handleSubmit(e, true)} className="btn btn-secondary">
              Collect & Print
            </button>
            <button type="submit" className="btn btn-primary">
              Record Payment
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
