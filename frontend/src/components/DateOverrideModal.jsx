import React, { useState } from 'react';
import { useGym } from '../context/GymContext';
import { Calendar, X, Check, RotateCcw, AlertTriangle } from 'lucide-react';
import { getTodayDateString } from '../utils/dateUtils';

export default function DateOverrideModal() {
  const { 
    isDateOverrideModalOpen, 
    setIsDateOverrideModalOpen, 
    applyManualDateOverride 
  } = useGym();

  const [inputDate, setInputDate] = useState(getTodayDateString());

  if (!isDateOverrideModalOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    if (!inputDate) return;
    applyManualDateOverride(inputDate);
  };

  const handleResetToSystem = () => {
    applyManualDateOverride(null);
  };

  return (
    <div className="modal-overlay" onClick={() => setIsDateOverrideModalOpen(false)}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px' }}>
        
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={18} style={{ color: 'var(--brand-primary)' }} />
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Set Today's Date Manually
            </h3>
          </div>
          <button onClick={() => setIsDateOverrideModalOpen(false)} className="btn-icon">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              If your computer's motherboard battery (CMOS) is weak and resets your PC clock, you can manually set today's real date here.
            </p>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Select Today's Real Date *</label>
              <input
                type="date"
                required
                className="form-input"
                value={inputDate}
                onChange={(e) => setInputDate(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
            <button
              type="button"
              onClick={handleResetToSystem}
              className="btn btn-secondary btn-sm"
              title="Reset to computer's default clock"
            >
              <RotateCcw size={13} />
              <span>Use PC Clock</span>
            </button>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setIsDateOverrideModalOpen(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
              >
                Apply Date
              </button>
            </div>
          </div>
        </form>

      </div>
    </div>
  );
}
