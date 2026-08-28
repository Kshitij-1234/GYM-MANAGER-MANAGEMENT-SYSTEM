import React, { useState, useMemo } from 'react';
import { useGym } from '../context/GymContext';
import { 
  FileText, 
  Plus, 
  Search, 
  Printer, 
  MessageSquare, 
  Trash2, 
  X, 
  CheckCircle2, 
  AlertCircle,
  CreditCard,
  User
} from 'lucide-react';
import { formatDate, getTodayDateString } from '../utils/dateUtils';
import { cleanPhoneNumber } from '../utils/whatsappUtils';

export default function InvoiceManager() {
  const { 
    invoices, 
    members, 
    plans, 
    settings, 
    addInvoice, 
    deleteInvoice,
    setReceiptMember,
    setIsReceiptModalOpen 
  } = useGym();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all', 'paid', 'due'
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Form for custom invoice creation
  const [formData, setFormData] = useState({
    selectedMemberId: '',
    memberName: '',
    phone: '',
    itemName: 'Gym Membership Fee',
    totalAmount: 1500,
    discount: 0,
    paidAmount: 1500,
    paymentMode: 'Cash',
  });

  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => {
      const matchSearch = 
        inv.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.memberName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.phone?.includes(searchTerm) ||
        inv.itemName?.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchSearch) return false;

      if (filterType === 'paid') return Number(inv.dueAmount || 0) === 0;
      if (filterType === 'due') return Number(inv.dueAmount || 0) > 0;

      return true;
    });
  }, [invoices, searchTerm, filterType]);

  const handleMemberSelect = (memberId) => {
    if (!memberId) {
      setFormData(prev => ({ ...prev, selectedMemberId: '', memberName: '', phone: '' }));
      return;
    }
    const member = members.find(m => m.id === memberId);
    if (member) {
      setFormData(prev => ({
        ...prev,
        selectedMemberId: member.id,
        memberName: member.name,
        phone: member.phone,
        itemName: `${member.planName || 'Gym Membership'} Fee`,
        totalAmount: member.totalAmount || 1500,
        paidAmount: member.totalAmount || 1500,
      }));
    }
  };

  const handleOpenPrint = (inv) => {
    // Map invoice structure to receipt format
    const receiptObj = {
      id: inv.memberId || inv.id,
      name: inv.memberName,
      phone: inv.phone,
      planName: inv.itemName,
      startDate: inv.startDate || inv.date,
      endDate: inv.endDate || inv.date,
      totalAmount: inv.totalAmount,
      discount: inv.discount || 0,
      paidAmount: inv.paidAmount,
      dueAmount: inv.dueAmount,
      paymentMode: inv.paymentMode,
    };
    setReceiptMember(receiptObj);
    setIsReceiptModalOpen(true);
  };

  const generateWhatsAppInvoiceUrl = (inv) => {
    const phone = cleanPhoneNumber(inv.phone);
    if (!phone) return '';

    const gymName = settings.gymName || 'Our Gym';
    const currency = settings.currency || '₹';

    let msg = `*PAYMENT RECEIPT / INVOICE*\n`;
    msg += `----------------------------\n`;
    msg += `*Gym:* ${gymName}\n`;
    msg += `*Receipt No:* ${inv.invoiceNumber}\n`;
    msg += `*Date:* ${formatDate(inv.date)}\n`;
    msg += `*Member:* ${inv.memberName}\n\n`;
    msg += `*Item:* ${inv.itemName}\n`;
    msg += `*Total Amount:* ${currency}${inv.totalAmount}\n`;

    if (Number(inv.discount || 0) > 0) {
      msg += `*Discount:* -${currency}${inv.discount}\n`;
    }

    msg += `*Amount Paid:* ${currency}${inv.paidAmount}\n`;

    if (Number(inv.dueAmount || 0) > 0) {
      msg += `*Balance Due:* ${currency}${inv.dueAmount}\n`;
    } else {
      msg += `*Status:* Fully Paid (Zero Due)\n`;
    }

    msg += `*Payment Mode:* ${inv.paymentMode || 'Cash'}\n`;
    msg += `----------------------------\n`;
    msg += `Thank you for training with us! 💪\n*${gymName}*`;

    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  };

  const dueAmount = Math.max(
    0,
    (Number(formData.totalAmount) - Number(formData.discount || 0)) - Number(formData.paidAmount || 0)
  );

  const handleCreateInvoice = (e, andPrint = false) => {
    e.preventDefault();
    if (!formData.memberName.trim()) {
      alert('Please enter or select a customer name.');
      return;
    }

    const created = addInvoice({
      ...formData,
      dueAmount,
    });

    setIsCreateOpen(false);

    if (andPrint && created) {
      handleOpenPrint(created);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Invoices & Billing History ({invoices.length})
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Instant payment receipts, custom invoices, and PDF printing
          </p>
        </div>

        <button 
          onClick={() => {
            setFormData({
              selectedMemberId: '',
              memberName: '',
              phone: '',
              itemName: 'Gym Membership Fee',
              totalAmount: 1500,
              discount: 0,
              paidAmount: 1500,
              paymentMode: 'Cash',
            });
            setIsCreateOpen(true);
          }} 
          className="btn btn-primary"
        >
          <Plus size={16} />
          <span>+ Create New Invoice</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ padding: '16px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* Search */}
        <div style={{ position: 'relative', flex: 1, minWidth: '260px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search by invoice #, member name, phone, or item..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '38px' }}
          />
        </div>

        {/* Filter Pills */}
        <div style={{ display: 'flex', gap: '6px', background: 'var(--bg-app)', padding: '4px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
          {[
            { id: 'all', label: `All (${invoices.length})` },
            { id: 'paid', label: 'Fully Paid' },
            { id: 'due', label: 'Has Balance Due' },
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

      {/* Invoices Table Card */}
      <div className="card">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: 'var(--bg-app)', borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontWeight: 600 }}>
                <th style={{ padding: '14px 18px' }}>Invoice No</th>
                <th style={{ padding: '14px 18px' }}>Date</th>
                <th style={{ padding: '14px 18px' }}>Member / Customer</th>
                <th style={{ padding: '14px 18px' }}>Item / Description</th>
                <th style={{ padding: '14px 18px' }}>Total Amount</th>
                <th style={{ padding: '14px 18px' }}>Paid</th>
                <th style={{ padding: '14px 18px' }}>Balance Due</th>
                <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No invoice records found.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map(inv => {
                  const hasDue = Number(inv.dueAmount || 0) > 0;
                  const waUrl = generateWhatsAppInvoiceUrl(inv);

                  return (
                    <tr
                      key={inv.id}
                      style={{ borderBottom: '1px solid var(--border-subtle)', transition: 'background 0.1s ease' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      {/* Invoice No */}
                      <td style={{ padding: '14px 18px', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {inv.invoiceNumber}
                      </td>

                      {/* Date */}
                      <td style={{ padding: '14px 18px', color: 'var(--text-secondary)' }}>
                        {formatDate(inv.date)}
                      </td>

                      {/* Member */}
                      <td style={{ padding: '14px 18px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {inv.memberName}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                          {inv.phone || 'No phone'}
                        </div>
                      </td>

                      {/* Item */}
                      <td style={{ padding: '14px 18px', color: 'var(--text-secondary)' }}>
                        {inv.itemName}
                      </td>

                      {/* Total */}
                      <td style={{ padding: '14px 18px', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {settings.currency}{inv.totalAmount}
                      </td>

                      {/* Paid */}
                      <td style={{ padding: '14px 18px', color: 'var(--status-active-text)', fontWeight: 600 }}>
                        {settings.currency}{inv.paidAmount}
                      </td>

                      {/* Due */}
                      <td style={{ padding: '14px 18px' }}>
                        {hasDue ? (
                          <span className="badge badge-due">
                            {settings.currency}{inv.dueAmount}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--status-active-text)', fontSize: '12px', fontWeight: 600 }}>
                            ✓ Paid
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          {waUrl && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-icon"
                              style={{ color: '#16a34a' }}
                              title="Send Invoice Summary via WhatsApp"
                            >
                              <MessageSquare size={16} />
                            </a>
                          )}

                          <button
                            onClick={() => handleOpenPrint(inv)}
                            className="btn-icon"
                            title="Print / View Invoice"
                          >
                            <Printer size={16} />
                          </button>

                          <button
                            onClick={() => deleteInvoice(inv.id)}
                            className="btn-icon"
                            style={{ color: 'var(--status-expired-text)' }}
                            title="Delete Invoice"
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

      {/* Create Custom Invoice Modal */}
      {isCreateOpen && (
        <div className="modal-overlay" onClick={() => setIsCreateOpen(false)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '560px' }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText size={18} style={{ color: 'var(--brand-primary)' }} />
                <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Create Invoice / Receipt
                </h3>
              </div>
              <button onClick={() => setIsCreateOpen(false)} className="btn-icon">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                
                {/* Pick Existing Member or Type Custom */}
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Select Existing Member (Optional)</label>
                  <select
                    className="form-select"
                    value={formData.selectedMemberId}
                    onChange={(e) => handleMemberSelect(e.target.value)}
                  >
                    <option value="">-- Or enter walk-in customer below --</option>
                    {members.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.phone} • {m.planName})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Customer Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Amit Kumar"
                      className="form-input"
                      value={formData.memberName}
                      onChange={(e) => setFormData({ ...formData, memberName: e.target.value })}
                    />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Phone (WhatsApp)</label>
                    <input
                      type="tel"
                      placeholder="e.g. 9876543210"
                      className="form-input"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>

                {/* Item / Service */}
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Item / Service Description *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 3 Months Gym Membership, PT Session, Locker, Shaker"
                    className="form-input"
                    value={formData.itemName}
                    onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                  />
                </div>

                {/* Pricing row */}
                <div style={{
                  background: 'var(--bg-app)',
                  padding: '14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-light)',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '10px'
                }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Total ({settings.currency})</label>
                    <input
                      type="number"
                      min={0}
                      className="form-input"
                      value={formData.totalAmount}
                      onChange={(e) => setFormData({ ...formData, totalAmount: Number(e.target.value) })}
                    />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Discount ({settings.currency})</label>
                    <input
                      type="number"
                      min={0}
                      className="form-input"
                      value={formData.discount}
                      onChange={(e) => setFormData({ ...formData, discount: Number(e.target.value) })}
                    />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Paid ({settings.currency})</label>
                    <input
                      type="number"
                      min={0}
                      className="form-input"
                      value={formData.paidAmount}
                      onChange={(e) => setFormData({ ...formData, paidAmount: Number(e.target.value) })}
                    />
                  </div>
                </div>

                {/* Mode & Due */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', alignItems: 'center' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Payment Mode</label>
                    <select
                      className="form-select"
                      value={formData.paymentMode}
                      onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value })}
                    >
                      <option value="Cash">Cash</option>
                      <option value="UPI">UPI / GPay / PhonePe</option>
                      <option value="Card">Credit/Debit Card</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                    </select>
                  </div>

                  <div style={{
                    padding: '10px',
                    borderRadius: 'var(--radius-sm)',
                    background: dueAmount > 0 ? 'var(--status-due-bg)' : 'var(--status-active-bg)',
                    border: `1px solid ${dueAmount > 0 ? 'var(--status-due-border)' : 'var(--status-active-border)'}`,
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: '11px', fontWeight: 600, color: dueAmount > 0 ? 'var(--status-due-text)' : 'var(--status-active-text)' }}>
                      {dueAmount > 0 ? 'Balance Due' : 'Payment Status'}
                    </div>
                    <div style={{ fontSize: '15px', fontWeight: 700, color: dueAmount > 0 ? 'var(--status-due-text)' : 'var(--status-active-text)' }}>
                      {dueAmount > 0 ? `${settings.currency}${dueAmount}` : 'Fully Paid'}
                    </div>
                  </div>
                </div>

              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setIsCreateOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="button" onClick={(e) => handleCreateInvoice(e, true)} className="btn btn-secondary">
                  Save & Print
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
