import React, { useState } from 'react';
import { useGym } from '../context/GymContext';
import { CreditCard, Plus, Edit2, Trash2, Check, X, Shield } from 'lucide-react';

export default function PlanManager() {
  const { plans, updatePlans, settings } = useGym();
  const [isEditing, setIsEditing] = useState(false);
  const [currentPlan, setCurrentPlan] = useState({
    id: '',
    name: '',
    durationDays: 30,
    price: 1500,
    description: '',
  });

  const handleOpenAdd = () => {
    setCurrentPlan({
      id: `plan_${Date.now()}`,
      name: '',
      durationDays: 30,
      price: 1500,
      description: '',
    });
    setIsEditing(true);
  };

  const handleEdit = (plan) => {
    setCurrentPlan(plan);
    setIsEditing(true);
  };

  const handleDelete = (id) => {
    if (plans.length <= 1) {
      alert('You must have at least one membership plan.');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this plan?')) return;
    updatePlans(plans.filter(p => p.id !== id));
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!currentPlan.name.trim()) {
      alert('Please enter a plan name.');
      return;
    }

    const exists = plans.some(p => p.id === currentPlan.id);
    if (exists) {
      updatePlans(plans.map(p => (p.id === currentPlan.id ? currentPlan : p)));
    } else {
      updatePlans([...plans, currentPlan]);
    }

    setIsEditing(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Membership Plans & Pricing
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Configure membership durations, rates, and package inclusions
          </p>
        </div>

        <button onClick={handleOpenAdd} className="btn btn-primary">
          <Plus size={16} />
          <span>+ Create New Plan</span>
        </button>
      </div>

      {/* Plan Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '20px',
      }}>
        {plans.map(plan => (
          <div 
            key={plan.id} 
            className="card"
            style={{
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '16px',
              background: 'var(--grad-surface)',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {plan.durationDays} Days Duration
                </span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button onClick={() => handleEdit(plan)} className="btn-icon" title="Edit Plan">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => handleDelete(plan.id)} className="btn-icon" title="Delete Plan" style={{ color: 'var(--status-expired-text)' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
                {plan.name}
              </h3>

              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                {plan.description || 'Standard gym access & workout routines.'}
              </p>
            </div>

            <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '16px', display: 'flex', alignItems: 'baseline', gap: '4px' }}>
              <span style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)' }}>
                {settings.currency}{plan.price}
              </span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                / {plan.durationDays} days
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Plan Modal */}
      {isEditing && (
        <div className="modal-overlay" onClick={() => setIsEditing(false)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                {plans.some(p => p.id === currentPlan.id) ? 'Edit Plan' : 'Create New Membership Plan'}
              </h3>
              <button onClick={() => setIsEditing(false)} className="btn-icon">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Plan Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 3 Months Cardio + Weights"
                    className="form-input"
                    value={currentPlan.name}
                    onChange={(e) => setCurrentPlan({ ...currentPlan, name: e.target.value })}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Duration (Days) *</label>
                    <input
                      type="number"
                      required
                      min={1}
                      placeholder="e.g. 90"
                      className="form-input"
                      value={currentPlan.durationDays}
                      onChange={(e) => setCurrentPlan({ ...currentPlan, durationDays: Number(e.target.value) })}
                    />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Fee / Price ({settings.currency}) *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      placeholder="e.g. 4000"
                      className="form-input"
                      value={currentPlan.price}
                      onChange={(e) => setCurrentPlan({ ...currentPlan, price: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Description / Perks</label>
                  <input
                    type="text"
                    placeholder="e.g. Free locker, Diet consultation included"
                    className="form-input"
                    value={currentPlan.description}
                    onChange={(e) => setCurrentPlan({ ...currentPlan, description: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setIsEditing(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
