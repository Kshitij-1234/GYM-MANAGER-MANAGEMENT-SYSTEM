import React from 'react';
import { useGym } from '../context/GymContext';
import { X, Printer, Dumbbell } from 'lucide-react';
import { formatDate, getTodayDateString } from '../utils/dateUtils';

export default function ReceiptModal() {
  const { 
    receiptMember, 
    isReceiptModalOpen, 
    setIsReceiptModalOpen, 
    settings 
  } = useGym();

  if (!isReceiptModalOpen || !receiptMember) return null;

  const handlePrint = () => {
    window.print();
  };

  const receiptNumber = `REC-${receiptMember.id.replace('MEM-', '')}-${new Date().getFullYear()}`;

  return (
    <div className="modal-overlay" onClick={() => setIsReceiptModalOpen(false)}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
        
        {/* Modal Controls (Hidden in Print) */}
        <div className="modal-header no-print">
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Payment Receipt Preview
          </h3>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={handlePrint} className="btn btn-primary btn-sm">
              <Printer size={15} />
              <span>Print Receipt</span>
            </button>
            <button onClick={() => setIsReceiptModalOpen(false)} className="btn-icon">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Receipt Body */}
        <div className="modal-body printable-receipt" style={{ padding: '32px 28px', background: '#ffffff', color: '#0f172a' }}>
          
          {/* Gym Header */}
          <div style={{ textAlign: 'center', borderBottom: '2px dashed #cbd5e1', paddingBottom: '16px', marginBottom: '20px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', background: '#0f172a', color: '#fff', marginBottom: '8px' }}>
              <Dumbbell size={20} />
            </div>
            <h2 style={{ fontSize: '20px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0 }}>
              {settings.gymName || 'Apex Fitness'}
            </h2>
            <p style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
              {settings.address || 'Central City'}
            </p>
            <p style={{ fontSize: '12px', color: '#475569' }}>
              Phone: {settings.phone || '9876543210'}
            </p>
          </div>

          {/* Receipt Info Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '16px', color: '#475569' }}>
            <div>
              <strong>Receipt No:</strong> <span style={{ fontFamily: 'var(--font-mono)' }}>{receiptNumber}</span>
            </div>
            <div>
              <strong>Date:</strong> {formatDate(getTodayDateString())}
            </div>
          </div>

          {/* Member Details */}
          <div style={{ background: '#f8fafc', padding: '12px 14px', borderRadius: '6px', border: '1px solid #e2e8f0', marginBottom: '20px', fontSize: '13px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div>
                <span style={{ color: '#64748b', fontSize: '11px', display: 'block' }}>Member Name</span>
                <strong>{receiptMember.name}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b', fontSize: '11px', display: 'block' }}>Member ID</span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>{receiptMember.id}</span>
              </div>
              <div>
                <span style={{ color: '#64748b', fontSize: '11px', display: 'block' }}>Phone Number</span>
                <span>{receiptMember.phone}</span>
              </div>
              <div>
                <span style={{ color: '#64748b', fontSize: '11px', display: 'block' }}>Payment Mode</span>
                <span>{receiptMember.paymentMode || 'Cash'}</span>
              </div>
            </div>
          </div>

          {/* Plan & Fee Breakdown Table */}
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', marginBottom: '20px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #cbd5e1', textAlign: 'left', color: '#475569', fontWeight: 600 }}>
                <th style={{ padding: '8px 0' }}>Plan / Item</th>
                <th style={{ padding: '8px 0' }}>Period</th>
                <th style={{ padding: '8px 0', textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '12px 0', fontWeight: 600 }}>{receiptMember.planName || 'Standard Plan'}</td>
                <td style={{ padding: '12px 0', color: '#475569', fontSize: '12px' }}>
                  {formatDate(receiptMember.startDate)} - {formatDate(receiptMember.endDate)}
                </td>
                <td style={{ padding: '12px 0', textAlign: 'right', fontWeight: 600 }}>
                  {settings.currency}{receiptMember.totalAmount}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Summary Calculation */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', borderTop: '1px solid #cbd5e1', paddingTop: '12px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
              <span>Total Plan Fee:</span>
              <span>{settings.currency}{receiptMember.totalAmount}</span>
            </div>

            {Number(receiptMember.discount || 0) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                <span>Discount Applied:</span>
                <span>- {settings.currency}{receiptMember.discount}</span>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', fontWeight: 800, color: '#0f172a', borderTop: '1px solid #e2e8f0', paddingTop: '8px' }}>
              <span>Amount Paid:</span>
              <span>{settings.currency}{receiptMember.paidAmount}</span>
            </div>

            {Number(receiptMember.dueAmount || 0) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#991b1b', fontWeight: 600 }}>
                <span>Remaining Due:</span>
                <span>{settings.currency}{receiptMember.dueAmount}</span>
              </div>
            )}
          </div>

          {/* Terms / Footer */}
          <div style={{ textAlign: 'center', fontSize: '11px', color: '#64748b', borderTop: '1px dashed #cbd5e1', paddingTop: '14px', lineHeight: 1.5 }}>
            <p style={{ fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
              {settings.receiptFooter || 'Thank you for training with us!'}
            </p>
            <p>This is a computer generated payment receipt.</p>
          </div>

        </div>

        {/* Modal Footer (Hidden in Print) */}
        <div className="modal-footer no-print">
          <button onClick={() => setIsReceiptModalOpen(false)} className="btn btn-secondary">
            Close
          </button>
          <button onClick={handlePrint} className="btn btn-primary">
            <Printer size={15} />
            <span>Print / Save PDF</span>
          </button>
        </div>

      </div>
    </div>
  );
}
