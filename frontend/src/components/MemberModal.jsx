import React, { useState, useEffect } from 'react';
import { useGym } from '../context/GymContext';
import { X, Check, Dumbbell, Calendar, CreditCard, User, Phone, Sparkles } from 'lucide-react';
import { getTodayDateString, addDays, formatDate } from '../utils/dateUtils';

export default function MemberModal() {
  const { 
    isAddModalOpen, 
    setIsAddModalOpen, 
    editingMember, 
    setEditingMember,
    plans, 
    settings, 
    addMember, 
    updateMember,
    setReceiptMember,
    setIsReceiptModalOpen 
  } = useGym();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    emergencyPhone: '',
    gender: 'Male',
    age: '',
    planId: plans[0]?.id || '',
    startDate: getTodayDateString(),
    endDate: addDays(getTodayDateString(), plans[0]?.durationDays || 30),
    totalAmount: plans[0]?.price || 1500,
    discount: 0,
    paidAmount: plans[0]?.price || 1500,
    paymentMode: 'Cash',
    notes: '',
  });

  // Populate when editing
  useEffect(() => {
    if (editingMember) {
      setFormData({
        name: editingMember.name || '',
        phone: editingMember.phone || '',
        emergencyPhone: editingMember.emergencyPhone || '',
        gender: editingMember.gender || 'Male',
        age: editingMember.age || '',
        planId: editingMember.planId || plans[0]?.id || '',
        startDate: editingMember.startDate || getTodayDateString(),
        endDate: editingMember.endDate || addDays(getTodayDateString(), 30),
        totalAmount: editingMember.totalAmount || 0,
        discount: editingMember.discount || 0,
        paidAmount: editingMember.paidAmount || 0,
        paymentMode: editingMember.paymentMode || 'Cash',
        notes: editingMember.notes || '',
      });
    } else {
      const defaultPlan = plans[0] || { id: 'default', durationDays: 30, price: 1500 };
      setFormData({
        name: '',
        phone: '',
        emergencyPhone: '',
        gender: 'Male',
        age: '',
        planId: defaultPlan.id,
        startDate: getTodayDateString(),
        endDate: addDays(getTodayDateString(), defaultPlan.durationDays),
        totalAmount: defaultPlan.price,
        discount: 0,
        paidAmount: defaultPlan.price,
        paymentMode: 'Cash',
        notes: '',
      });
    }
  }, [editingMember, isAddModalOpen, plans]);

  if (!isAddModalOpen) return null;

  const handlePlanSelect = (plan) => {
    const calculatedEndDate = addDays(formData.startDate, plan.durationDays);
    const finalAmount = Math.max(0, plan.price - Number(formData.discount || 0));
    setFormData(prev => ({
      ...prev,
      planId: plan.id,
      endDate: calculatedEndDate,
      totalAmount: plan.price,
      paidAmount: finalAmount,
    }));
  };

  const handleStartDateChange = (newStartDate) => {
    const selectedPlan = plans.find(p => p.id === formData.planId) || { durationDays: 30 };
    setFormData(prev => ({
      ...prev,
      startDate: newStartDate,
      endDate: addDays(newStartDate, selectedPlan.durationDays),
    }));
  };

  const handleDiscountChange = (discountVal) => {
    const numDiscount = Number(discountVal) || 0;
    const finalAmount = Math.max(0, Number(formData.totalAmount || 0) - numDiscount);
    setFormData(prev => ({
      ...prev,
      discount: numDiscount,
      paidAmount: finalAmount,
    }));
  };

  const dueAmount = Math.max(
    0, 
    (Number(formData.totalAmount) - Number(formData.discount || 0)) - Number(formData.paidAmount || 0)
  );

  const handleSubmit = (e, andPrint = false) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      alert('Please enter member name.');
      return;
    }
    if (!formData.phone.trim()) {
      alert('Please enter member phone number.');
      return;
    }

    const selectedPlan = plans.find(p => p.id === formData.planId);
    const payload = {
      ...formData,
      planName: selectedPlan ? selectedPlan.name : 'Custom Plan',
      dueAmount,
    };

    let savedMember;
    if (editingMember) {
      updateMember(editingMember.id, payload);
      savedMember = { ...editingMember, ...payload };
    } else {
      savedMember = addMember(payload);
    }

    setIsAddModalOpen(false);
    setEditingMember(null);

    if (andPrint && savedMember) {
      setReceiptMember(savedMember);
      setIsReceiptModalOpen(true);
    }
  };

  return (
    <div className="modal-overlay" onClick={() => setIsAddModalOpen(false)}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '680px' }}>
        
        {/* Modal Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--brand-primary)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <User size={16} />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                {editingMember ? 'Edit Member Details' : 'New Member Registration'}
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Fast offline entry • Auto-calculates dates & dues
              </p>
            </div>
          </div>
          <button onClick={() => setIsAddModalOpen(false)} className="btn-icon">
            <X size={18} />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Section 1: Personal Details */}
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                1. Member Information
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    className="form-input"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Phone / WhatsApp Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9876543210"
                    className="form-input"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Gender</label>
                  <select
                    className="form-select"
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Age / DOB</label>
                  <input
                    type="number"
                    placeholder="e.g. 25"
                    className="form-input"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Membership Plan Selection */}
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                2. Membership Plan
              </h4>

              {/* Plan Cards Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                gap: '10px',
                marginBottom: '14px',
              }}>
                {plans.map(plan => {
                  const isSelected = formData.planId === plan.id;
                  return (
                    <div
                      key={plan.id}
                      onClick={() => handlePlanSelect(plan)}
                      style={{
                        padding: '12px',
                        borderRadius: 'var(--radius-sm)',
                        border: isSelected ? '2px solid var(--brand-primary)' : '1px solid var(--border-light)',
                        background: isSelected ? 'var(--bg-hover)' : 'var(--bg-card)',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                        {plan.name}
                      </div>
                      <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>
                        {settings.currency}{plan.price}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                        {plan.durationDays} days
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Start Date & End Date Preview */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Start Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={formData.startDate}
                    onChange={(e) => handleStartDateChange(e.target.value)}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Valid Till (Expiry)</label>
                  <input
                    type="date"
                    className="form-input"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Billing & Payment */}
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                3. Payment & Billing
              </h4>

              <div style={{
                background: 'var(--bg-app)',
                padding: '14px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '12px',
                marginBottom: '14px',
              }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Plan Fee ({settings.currency})</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.totalAmount}
                    onChange={(e) => setFormData({ ...formData, totalAmount: Number(e.target.value) })}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Discount ({settings.currency})</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.discount}
                    onChange={(e) => handleDiscountChange(e.target.value)}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Amount Paid ({settings.currency})</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.paidAmount}
                    onChange={(e) => setFormData({ ...formData, paidAmount: Number(e.target.value) })}
                  />
                </div>
              </div>

              {/* Due and Payment Mode */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', alignItems: 'center' }}>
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
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: dueAmount > 0 ? 'var(--status-due-bg)' : 'var(--status-active-bg)',
                  border: `1px solid ${dueAmount > 0 ? 'var(--status-due-border)' : 'var(--status-active-border)'}`,
                  textAlign: 'center',
                }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: dueAmount > 0 ? 'var(--status-due-text)' : 'var(--status-active-text)' }}>
                    {dueAmount > 0 ? 'Pending Balance Due' : 'Status'}
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: dueAmount > 0 ? 'var(--status-due-text)' : 'var(--status-active-text)' }}>
                    {dueAmount > 0 ? `${settings.currency}${dueAmount}` : 'Fully Paid'}
                  </div>
                </div>
              </div>
            </div>

            {/* Optional Notes */}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Notes / Fitness Goal (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Weight training, Morning batch, Locker #12"
                className="form-input"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>

          </div>

          {/* Modal Footer */}
          <div className="modal-footer">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={(e) => handleSubmit(e, true)}
              className="btn btn-secondary"
              title="Save member and preview printable receipt"
            >
              Save & Print Receipt
            </button>

            <button
              type="submit"
              className="btn btn-primary"
            >
              {editingMember ? 'Save Changes' : 'Register Member'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
