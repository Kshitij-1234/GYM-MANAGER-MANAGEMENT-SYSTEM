import React, { useState, useRef } from 'react';
import { useGym } from '../context/GymContext';
import { 
  Building2, 
  Download, 
  Upload, 
  RotateCcw, 
  Save, 
  ShieldCheck, 
  Phone, 
  MapPin, 
  FileText,
  FileSpreadsheet
} from 'lucide-react';
import { exportFullBackupJSON } from '../utils/storage';

export default function SettingsTab() {
  const { settings, updateSettings, restoreBackupData, resetToSampleData, setIsImportModalOpen } = useGym();
  const [formData, setFormData] = useState({ ...settings });
  const [isSaved, setIsSaved] = useState(false);
  const fileInputRef = useRef(null);

  const handleSaveSettings = (e) => {
    e.preventDefault();
    updateSettings(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  const handleFileImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        restoreBackupData(parsed);
      } catch (err) {
        alert('Failed to parse backup JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '880px', margin: '0 auto' }}>
      
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
          Gym Settings & Data Management
        </h2>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          Configure gym profile, invoice branding, and manage offline data backups
        </p>
      </div>

      {/* Gym Profile Form */}
      <div className="card">
        <div className="card-header-gradient">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Building2 size={18} style={{ color: 'var(--brand-primary)' }} />
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Gym Profile & Invoice Branding
            </h3>
          </div>
        </div>

        <form onSubmit={handleSaveSettings}>
          <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Gym / Business Name *</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={formData.gymName}
                  onChange={(e) => setFormData({ ...formData, gymName: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Owner / Trainer Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.ownerName}
                  onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Contact Phone Number</label>
                <input
                  type="tel"
                  className="form-input"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Currency Symbol</label>
                <input
                  type="text"
                  placeholder="₹ or $"
                  className="form-input"
                  value={formData.currency}
                  onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Gym Physical Address (Shown on Receipts)</label>
              <input
                type="text"
                className="form-input"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Receipt Footer Message / Notes</label>
              <input
                type="text"
                className="form-input"
                value={formData.receiptFooter}
                onChange={(e) => setFormData({ ...formData, receiptFooter: e.target.value })}
              />
            </div>

          </div>

          <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border-light)', background: 'var(--bg-app)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '13px', color: 'var(--status-active-text)', fontWeight: 600 }}>
              {isSaved && '✓ Settings saved successfully!'}
            </span>
            <button type="submit" className="btn btn-primary">
              <Save size={15} />
              <span>Save Settings</span>
            </button>
          </div>
        </form>
      </div>

      {/* Data Backup & Restore Center (Crucial for Local-Only Apps) */}
      <div className="card">
        <div className="card-header-gradient">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={18} style={{ color: 'var(--status-active-text)' }} />
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Data Backup, Export & Portability
            </h3>
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            100% Offline
          </span>
        </div>

        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            Because this system runs completely offline on your computer, you can take a complete backup anytime. If you ever switch computers or want a safe copy, download the backup file.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            
            {/* Export Backup Card */}
            <div style={{
              padding: '16px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-light)',
              background: 'var(--bg-app)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '12px'
            }}>
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  Export Full Backup (.json)
                </h4>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Saves all members, attendance, plans, and payments to a single safe file.
                </p>
              </div>
              <button onClick={exportFullBackupJSON} className="btn btn-primary btn-sm">
                <Download size={14} />
                <span>Download Backup</span>
              </button>
            </div>

            {/* Restore Backup Card */}
            <div style={{
              padding: '16px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-light)',
              background: 'var(--bg-app)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '12px'
            }}>
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  Restore From Backup
                </h4>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Load and restore all records from a previously saved `.json` file.
                </p>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                accept=".json"
                style={{ display: 'none' }}
                onChange={handleFileImport}
              />
              <button onClick={() => fileInputRef.current?.click()} className="btn btn-secondary btn-sm">
                <Upload size={14} />
                <span>Select & Restore File</span>
              </button>
            </div>

            {/* Import Excel / CSV Card */}
            <div style={{
              padding: '16px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-light)',
              background: 'var(--bg-app)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '12px'
            }}>
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  Import Excel / CSV Sheet
                </h4>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Migrate members from Excel (.xlsx, .xls) or another gym software.
                </p>
              </div>
              <button onClick={() => setIsImportModalOpen(true)} className="btn btn-primary btn-sm">
                <FileSpreadsheet size={14} />
                <span>Import Spreadsheet</span>
              </button>
            </div>

            {/* Reset / Demo Data Card */}
            <div style={{
              padding: '16px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-light)',
              background: 'var(--bg-app)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '12px'
            }}>
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  Load Sample Demo Data
                </h4>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Loads realistic sample gym members to test or demonstrate all features.
                </p>
              </div>
              <button onClick={resetToSampleData} className="btn btn-secondary btn-sm">
                <RotateCcw size={14} />
                <span>Reset to Sample Data</span>
              </button>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
}
