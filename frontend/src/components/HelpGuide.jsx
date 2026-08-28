import React, { useState } from 'react';
import { useGym } from '../context/GymContext';
import { 
  HelpCircle, 
  ShieldCheck, 
  Smartphone, 
  Printer, 
  MessageSquare, 
  Database, 
  RefreshCw, 
  ChevronDown, 
  ChevronUp, 
  CheckCircle2, 
  AlertTriangle,
  Laptop,
  CreditCard,
  Users
} from 'lucide-react';
import { exportFullBackupJSON } from '../utils/storage';

export default function HelpGuide() {
  const { settings } = useGym();
  const [openSection, setOpenSection] = useState('backups'); // default open

  const toggleSection = (id) => {
    setOpenSection(openSection === id ? null : id);
  };

  const guideSections = [
    {
      id: 'backups',
      title: '1. Backup & Data Safety (What if my PC crashes?)',
      icon: Database,
      badge: 'Most Important',
      badgeColor: 'var(--status-expiring-bg)',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13px', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
          <p>
            Because this software runs <strong>100% offline on your computer</strong>, your members' private phone numbers and financial records never go to external servers. Here is how to keep your records 100% safe:
          </p>

          <div style={{ background: 'var(--bg-app)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
            <h5 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
              💡 Best Practice (Recommended Weekly Routine):
            </h5>
            <ol style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <li>Click the <strong>"Backup Data"</strong> button in the top navigation bar (takes 2 seconds).</li>
              <li>Save the downloaded <code>.json</code> file to your <strong>Google Drive</strong>, <strong>OneDrive</strong>, or a <strong>USB Pen Drive</strong>.</li>
              <li>Or email the file to your own Gmail / WhatsApp.</li>
            </ol>
          </div>

          <div style={{ background: 'var(--status-active-bg)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--status-active-border)' }}>
            <h5 style={{ fontWeight: 700, color: 'var(--status-active-text)', marginBottom: '4px' }}>
              🔄 How to Restore Data on a New PC or Mac:
            </h5>
            <p style={{ color: 'var(--status-active-text)' }}>
              If you ever change computers, format Windows, or get a new laptop: install the app, go to <strong>Settings &gt; Restore from Backup</strong>, select your <code>.json</code> file, and all your records, plans, and invoices will reappear instantly.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'whatsapp',
      title: '2. 1-Click WhatsApp Expiry & Due Reminders',
      icon: MessageSquare,
      badge: 'Zero API Cost',
      badgeColor: 'var(--status-active-bg)',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
          <p>
            You do <strong>not</strong> need to pay monthly fees for expensive SMS gateways or WhatsApp Business APIs.
          </p>
          <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <li>When a member's plan is expiring within 7 days or has expired, a green <strong>WhatsApp icon / Remind button</strong> appears next to their name.</li>
            <li>Clicking it opens WhatsApp (Web or Desktop) with a <strong>pre-typed personalized message</strong> containing their name, gym name, plan, and expiry date.</li>
            <li>All you do is press <strong>Send</strong>.</li>
          </ul>
        </div>
      ),
    },
    {
      id: 'printing',
      title: '3. Printing Receipts & Saving as PDF',
      icon: Printer,
      badge: 'Standard A4 & Thermal',
      badgeColor: 'var(--bg-app)',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
          <p>
            You can generate and print clean receipts anytime when registering a member, renewing a plan, collecting dues, or from the <strong>Invoices</strong> tab:
          </p>
          <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <li>Click <strong>Print Receipt</strong> on any member or invoice.</li>
            <li>Press <strong>Print / Save PDF</strong>.</li>
            <li>In the Windows/Mac print dialog, you can either select your physical printer (standard A4 or small receipt printer) or choose <strong>"Save as PDF"</strong> to send the PDF file to the client.</li>
          </ul>
        </div>
      ),
    },
    {
      id: 'mobile',
      title: '4. How to Open on Mobile Phone or Tablet (Same Wi-Fi)',
      icon: Smartphone,
      badge: 'Reception & Phone',
      badgeColor: 'var(--bg-app)',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
          <p>
            You can use this software on your phone while walking on the gym floor:
          </p>
          <ol style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <li>Make sure your mobile phone is connected to the <strong>same Wi-Fi</strong> as this computer.</li>
            <li>Open the browser on your phone (Chrome or Safari) and enter your computer's local network address.</li>
            <li><strong>Add to Home Screen:</strong> On mobile, tap the browser menu (⋮ or Share) and select <em>"Add to Home Screen"</em> to use it like a full-screen mobile app!</li>
          </ol>
        </div>
      ),
    },
    {
      id: 'mac_windows',
      title: '5. Using on Windows vs Apple Mac',
      icon: Laptop,
      badge: 'Cross-Platform',
      badgeColor: 'var(--bg-app)',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
          <p>
            The software is fully compatible with both Windows and Mac:
          </p>
          <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <li><strong>On Windows:</strong> Double-click the <code>.exe</code> installer to run.</li>
            <li><strong>On Mac:</strong> Open the <code>.dmg</code> or add the web version to your Mac Dock (<em>File &gt; Add to Dock in Safari</em>).</li>
            <li><strong>Free iCloud / OneDrive sync:</strong> If you keep your backup folder inside your Documents, Mac (iCloud) and Windows (OneDrive) will automatically sync your backup files to your cloud for free!</li>
          </ul>
        </div>
      ),
    },
    {
      id: 'renewals_dues',
      title: '6. How to Renew Members & Collect Balance Dues',
      icon: CreditCard,
      badge: 'Daily Operations',
      badgeColor: 'var(--bg-app)',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
          <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <li><strong>Renew a Member:</strong> Click on the member's row or the eye icon (👁️) to open their profile, click <strong>"Renew Plan"</strong>, pick the plan, enter the amount paid, and click Confirm. If their current plan has days left, the new plan start date automatically chains from their current end date!</li>
            <li><strong>Collect Remaining Due:</strong> Click the orange <strong>"Due"</strong> badge on any member row or in their profile, enter the amount paid today, and save. The ledger and receipts update automatically.</li>
          </ul>
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '880px', margin: '0 auto' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Owner's Operational Guide & Troubleshooting
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Step-by-step instructions for data backups, mobile use, billing, and troubleshooting
          </p>
        </div>

        <button onClick={exportFullBackupJSON} className="btn btn-primary btn-sm">
          <Database size={15} />
          <span>Download Safe Backup Now</span>
        </button>
      </div>

      {/* Guide Accordions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {guideSections.map(section => {
          const isOpen = openSection === section.id;
          const Icon = section.icon;

          return (
            <div key={section.id} className="card" style={{ overflow: 'hidden' }}>
              <button
                onClick={() => toggleSection(section.id)}
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  background: isOpen ? 'var(--grad-card-header)' : '#ffffff',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-app)',
                    color: 'var(--text-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px solid var(--border-light)'
                  }}>
                    <Icon size={16} />
                  </div>
                  <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {section.title}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {section.badge && (
                    <span style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      padding: '3px 8px',
                      borderRadius: 'var(--radius-full)',
                      background: section.badgeColor,
                      color: 'var(--text-secondary)',
                      border: '1px solid var(--border-light)'
                    }}>
                      {section.badge}
                    </span>
                  )}
                  {isOpen ? <ChevronUp size={18} style={{ color: 'var(--text-muted)' }} /> : <ChevronDown size={18} style={{ color: 'var(--text-muted)' }} />}
                </div>
              </button>

              {isOpen && (
                <div style={{ padding: '20px', borderTop: '1px solid var(--border-light)', background: '#ffffff' }}>
                  {section.content}
                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
}
