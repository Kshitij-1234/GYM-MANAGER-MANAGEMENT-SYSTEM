import React, { useState, useRef } from 'react';
import { useGym } from '../context/GymContext';
import { 
  FileSpreadsheet, 
  Upload, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  FileCheck,
  Users
} from 'lucide-react';
import { parseSpreadsheetFile, downloadSampleExcelTemplate } from '../utils/importUtils';

export default function ImportModal() {
  const { isImportModalOpen, setIsImportModalOpen, importMembersList } = useGym();
  const [file, setFile] = useState(null);
  const [parsedMembers, setParsedMembers] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [importMode, setImportMode] = useState('append'); // 'append' | 'replace'
  const fileInputRef = useRef(null);

  if (!isImportModalOpen) return null;

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setErrorMsg('');
    setIsLoading(true);
    setFile(selectedFile);

    try {
      const records = await parseSpreadsheetFile(selectedFile);
      setParsedMembers(records);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to read spreadsheet file.');
      setParsedMembers([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmImport = () => {
    if (!parsedMembers || parsedMembers.length === 0) {
      alert('No valid member records to import.');
      return;
    }

    if (importMode === 'replace') {
      if (!window.confirm(`Are you sure you want to REPLACE all existing members with these ${parsedMembers.length} imported records?`)) {
        return;
      }
    }

    importMembersList(parsedMembers, importMode);
    alert(`Successfully imported ${parsedMembers.length} members!`);
    setIsImportModalOpen(false);
    setParsedMembers([]);
    setFile(null);
  };

  return (
    <div className="modal-overlay" onClick={() => setIsImportModalOpen(false)}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '780px' }}>
        
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileSpreadsheet size={20} style={{ color: 'var(--brand-primary)' }} />
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Import Members from Excel / CSV
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Supports .xlsx, .xls, and .csv files from any software or spreadsheet
              </p>
            </div>
          </div>
          <button onClick={() => setIsImportModalOpen(false)} className="btn-icon">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Top Instruction & Template Download Banner */}
          <div style={{
            padding: '14px 18px',
            background: 'var(--bg-app)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Have an existing member list in Excel or another software?
              </h4>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Upload your file directly or download our ready-made template.
              </p>
            </div>
            <button onClick={downloadSampleExcelTemplate} className="btn btn-secondary btn-sm">
              <Download size={14} />
              <span>Download Excel Template (.xlsx)</span>
            </button>
          </div>

          {/* Upload Drop Zone */}
          <div 
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: '2px dashed var(--border-strong)',
              borderRadius: 'var(--radius-md)',
              padding: '28px 20px',
              textAlign: 'center',
              cursor: 'pointer',
              background: file ? 'var(--status-active-bg)' : 'var(--bg-card-subtle)',
              transition: 'all 0.15s ease'
            }}
          >
            <input
              type="file"
              ref={fileInputRef}
              accept=".csv, .xlsx, .xls"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
            
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px', borderRadius: '50%', background: '#ffffff', boxShadow: 'var(--shadow-xs)', marginBottom: '10px' }}>
              {file ? <FileCheck size={24} style={{ color: 'var(--status-active-text)' }} /> : <Upload size={24} style={{ color: 'var(--text-secondary)' }} />}
            </div>

            <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>
              {file ? file.name : 'Click to Browse or Drag & Drop Excel/CSV file'}
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Supports Microsoft Excel (.xlsx, .xls) and CSV (.csv)
            </p>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div style={{ padding: '12px 16px', borderRadius: 'var(--radius-sm)', background: 'var(--status-expired-bg)', border: '1px solid var(--status-expired-border)', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--status-expired-text)', fontSize: '13px' }}>
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Preview Table */}
          {parsedMembers.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--status-active-text)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={16} />
                  Found {parsedMembers.length} valid members in file:
                </span>

                {/* Import Mode Selector */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'append'}
                      onChange={() => setImportMode('append')}
                    />
                    <span>Add to existing</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'replace'}
                      onChange={() => setImportMode('replace')}
                    />
                    <span style={{ color: 'var(--status-expired-text)' }}>Replace existing</span>
                  </label>
                </div>
              </div>

              <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-app)', borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)' }}>
                      <th style={{ padding: '8px 12px' }}>Name</th>
                      <th style={{ padding: '8px 12px' }}>Phone</th>
                      <th style={{ padding: '8px 12px' }}>Plan</th>
                      <th style={{ padding: '8px 12px' }}>Start Date</th>
                      <th style={{ padding: '8px 12px' }}>Expiry Date</th>
                      <th style={{ padding: '8px 12px' }}>Due</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedMembers.slice(0, 10).map((m, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '8px 12px', fontWeight: 600 }}>{m.name}</td>
                        <td style={{ padding: '8px 12px', fontFamily: 'var(--font-mono)' }}>{m.phone}</td>
                        <td style={{ padding: '8px 12px' }}>{m.planName}</td>
                        <td style={{ padding: '8px 12px' }}>{m.startDate}</td>
                        <td style={{ padding: '8px 12px' }}>{m.endDate}</td>
                        <td style={{ padding: '8px 12px' }}>{m.dueAmount > 0 ? `₹${m.dueAmount}` : 'Paid'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {parsedMembers.length > 10 && (
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center' }}>
                  ...and {parsedMembers.length - 10} more members ready to import.
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button onClick={() => setIsImportModalOpen(false)} className="btn btn-secondary">
            Cancel
          </button>
          <button 
            onClick={handleConfirmImport} 
            disabled={parsedMembers.length === 0}
            className="btn btn-primary"
            style={{ opacity: parsedMembers.length === 0 ? 0.6 : 1, cursor: parsedMembers.length === 0 ? 'not-allowed' : 'pointer' }}
          >
            <Upload size={15} />
            <span>Confirm & Import ({parsedMembers.length} Members)</span>
          </button>
        </div>

      </div>
    </div>
  );
}
