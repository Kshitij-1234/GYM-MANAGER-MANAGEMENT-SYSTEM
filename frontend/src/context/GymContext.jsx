import React, { createContext, useContext, useState, useEffect } from 'react';
import { loadGymData, saveGymData, getDefaultSampleMembers, getDefaultSampleInvoices } from '../utils/storage';
import { 
  getTodayDateString, 
  addDays, 
  getLatestDatabaseDate, 
  fetchInternetDate, 
  setSystemTimeOffset,
  setManualOverrideDate
} from '../utils/dateUtils';

const GymContext = createContext(null);

export function GymProvider({ children }) {
  const [data, setData] = useState(() => loadGymData());
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'members', 'invoices', 'attendance', 'plans', 'settings', 'help'
  
  // Time & Clock Protection State
  const [isSyncingTime, setIsSyncingTime] = useState(false);
  const [timeSyncStatus, setTimeSyncStatus] = useState(null); // { success: boolean, message: string }
  const [clockWarning, setClockWarning] = useState(null);
  
  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [receiptMember, setReceiptMember] = useState(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentTargetMember, setPaymentTargetMember] = useState(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isDateOverrideModalOpen, setIsDateOverrideModalOpen] = useState(false);

  // Check PC clock sanity on load and try silent internet sync
  useEffect(() => {
    const checkClockSanity = () => {
      const pcDate = new Date().toISOString().split('T')[0];
      const latestDbDate = getLatestDatabaseDate(data.members, data.invoices);

      if (latestDbDate && pcDate < latestDbDate) {
        setClockWarning({
          pcDate,
          latestDbDate,
          message: `Your PC clock is set to ${pcDate}, which is earlier than your latest gym records (${latestDbDate}). Please sync with internet or set today's date.`,
        });
      } else {
        setClockWarning(null);
      }
    };

    checkClockSanity();

    // Silent background internet time sync attempt
    fetchInternetDate().then(res => {
      if (res && res.success) {
        setSystemTimeOffset(res.offsetMs);
        setClockWarning(null);
      }
    }).catch(() => {});
  }, [data.members, data.invoices]);

  const syncTimeWithInternet = async () => {
    setIsSyncingTime(true);
    setTimeSyncStatus(null);
    try {
      const res = await fetchInternetDate();
      if (res.success) {
        setSystemTimeOffset(res.offsetMs);
        setClockWarning(null);
        setTimeSyncStatus({ success: true, message: `Synced! True Date: ${res.dateString}` });
        setTimeout(() => setTimeSyncStatus(null), 4000);
      } else {
        setTimeSyncStatus({ success: false, message: 'Could not connect to internet time. Please check your Wi-Fi or set date manually.' });
      }
    } catch {
      setTimeSyncStatus({ success: false, message: 'Internet time sync failed. Please check Wi-Fi.' });
    } finally {
      setIsSyncingTime(false);
    }
  };

  const applyManualDateOverride = (manualDateStr) => {
    if (!manualDateStr) {
      setManualOverrideDate(null);
    } else {
      setManualOverrideDate(manualDateStr);
    }
    setClockWarning(null);
    setIsDateOverrideModalOpen(false);
  };

  // Sync to local storage on any state change
  useEffect(() => {
    saveGymData(data);
  }, [data]);

  // --- INVOICE ACTIONS ---
  const addInvoice = (invoiceObj) => {
    const nextInvNumber = 1000 + (data.invoices ? data.invoices.length + 1 : 1);
    const newInvoice = {
      id: `INV-${nextInvNumber}`,
      invoiceNumber: `INV-${nextInvNumber}-${new Date().getFullYear()}`,
      date: getTodayDateString(),
      ...invoiceObj,
    };

    setData(prev => ({
      ...prev,
      invoices: [newInvoice, ...(prev.invoices || [])],
    }));

    return newInvoice;
  };

  const deleteInvoice = (id) => {
    if (!window.confirm('Are you sure you want to delete this invoice record?')) return;
    setData(prev => ({
      ...prev,
      invoices: (prev.invoices || []).filter(inv => inv.id !== id),
    }));
  };

  // --- MEMBER ACTIONS ---
  const addMember = (newMemberData) => {
    const nextIdNumber = 1000 + (data.members.length + 1);
    const newMember = {
      id: `MEM-${nextIdNumber}`,
      joinDate: getTodayDateString(),
      ...newMemberData,
    };

    // Automatically generate an invoice for the new member
    const nextInvNumber = 1000 + (data.invoices ? data.invoices.length + 1 : 1);
    const newInvoice = {
      id: `INV-${nextInvNumber}`,
      invoiceNumber: `INV-${nextInvNumber}-${new Date().getFullYear()}`,
      date: getTodayDateString(),
      memberId: newMember.id,
      memberName: newMember.name,
      phone: newMember.phone,
      itemName: `${newMember.planName || 'Membership'} (New Registration)`,
      startDate: newMember.startDate,
      endDate: newMember.endDate,
      totalAmount: newMember.totalAmount || 0,
      discount: newMember.discount || 0,
      paidAmount: newMember.paidAmount || 0,
      dueAmount: newMember.dueAmount || 0,
      paymentMode: newMember.paymentMode || 'Cash',
    };

    setData(prev => ({
      ...prev,
      members: [newMember, ...prev.members],
      invoices: [newInvoice, ...(prev.invoices || [])],
    }));

    return newMember;
  };

  const updateMember = (id, updatedFields) => {
    setData(prev => ({
      ...prev,
      members: prev.members.map(m => (m.id === id ? { ...m, ...updatedFields } : m)),
    }));
  };

  const deleteMember = (id) => {
    if (!window.confirm('Are you sure you want to delete this member?')) return;
    setData(prev => ({
      ...prev,
      members: prev.members.filter(m => m.id !== id),
    }));
    if (selectedMember?.id === id) {
      setIsDetailsModalOpen(false);
      setSelectedMember(null);
    }
  };

  const renewMembership = (memberId, planId, durationDays, planName, price, paidAmount, paymentMode) => {
    const member = data.members.find(m => m.id === memberId);
    if (!member) return;

    const today = getTodayDateString();
    const startDate = member.endDate && member.endDate > today ? member.endDate : today;
    const endDate = addDays(startDate, durationDays);
    const dueAmount = Math.max(0, price - paidAmount);

    const nextInvNumber = 1000 + (data.invoices ? data.invoices.length + 1 : 1);
    const renewalInvoice = {
      id: `INV-${nextInvNumber}`,
      invoiceNumber: `INV-${nextInvNumber}-${new Date().getFullYear()}`,
      date: today,
      memberId: member.id,
      memberName: member.name,
      phone: member.phone,
      itemName: `${planName} (Renewal)`,
      startDate,
      endDate,
      totalAmount: price,
      discount: 0,
      paidAmount,
      dueAmount,
      paymentMode: paymentMode || 'Cash',
    };

    setData(prev => ({
      ...prev,
      members: prev.members.map(m => (m.id === memberId ? {
        ...m,
        planId,
        planName,
        startDate,
        endDate,
        totalAmount: price,
        paidAmount,
        dueAmount,
        paymentMode: paymentMode || 'Cash',
      } : m)),
      invoices: [renewalInvoice, ...(prev.invoices || [])],
    }));
  };

  const recordDuePayment = (memberId, amountPaidNow) => {
    const member = data.members.find(m => m.id === memberId);
    if (!member) return;

    const newPaid = Number(member.paidAmount || 0) + Number(amountPaidNow);
    const newDue = Math.max(0, Number(member.totalAmount || 0) - newPaid);

    const nextInvNumber = 1000 + (data.invoices ? data.invoices.length + 1 : 1);
    const dueReceiptInvoice = {
      id: `INV-${nextInvNumber}`,
      invoiceNumber: `INV-${nextInvNumber}-${new Date().getFullYear()}`,
      date: getTodayDateString(),
      memberId: member.id,
      memberName: member.name,
      phone: member.phone,
      itemName: `Due Payment Clearance (${member.planName || 'Membership'})`,
      startDate: member.startDate,
      endDate: member.endDate,
      totalAmount: amountPaidNow,
      discount: 0,
      paidAmount: amountPaidNow,
      dueAmount: newDue,
      paymentMode: member.paymentMode || 'Cash',
    };

    setData(prev => ({
      ...prev,
      members: prev.members.map(m => (m.id === memberId ? {
        ...m,
        paidAmount: newPaid,
        dueAmount: newDue,
      } : m)),
      invoices: [dueReceiptInvoice, ...(prev.invoices || [])],
    }));
  };

  // --- ATTENDANCE ACTIONS ---
  const toggleAttendance = (dateStr, memberId) => {
    setData(prev => {
      const currentList = prev.attendance[dateStr] || [];
      const isPresent = currentList.includes(memberId);
      const updatedList = isPresent
        ? currentList.filter(id => id !== memberId)
        : [...currentList, memberId];

      return {
        ...prev,
        attendance: {
          ...prev.attendance,
          [dateStr]: updatedList,
        },
      };
    });
  };

  // --- SETTINGS & PLANS ---
  const updateSettings = (newSettings) => {
    setData(prev => ({ ...prev, settings: { ...prev.settings, ...newSettings } }));
  };

  const updatePlans = (newPlans) => {
    setData(prev => ({ ...prev, plans: newPlans }));
  };

  // --- SPREADSHEET IMPORT ---
  const importMembersList = (newMembersArray, mode = 'append') => {
    if (!newMembersArray || !newMembersArray.length) return;

    if (mode === 'replace') {
      setData(prev => ({
        ...prev,
        members: newMembersArray,
      }));
    } else {
      // Append mode: ensure unique IDs
      const currentHighestNum = prevHighest => {
        let max = 1000;
        data.members.forEach(m => {
          const num = parseInt(m.id?.replace('MEM-', ''), 10);
          if (!isNaN(num) && num > max) max = num;
        });
        return max;
      };

      let startNum = currentHighestNum();
      const formattedAppended = newMembersArray.map((m, idx) => ({
        ...m,
        id: `MEM-${startNum + idx + 1}`,
      }));

      setData(prev => ({
        ...prev,
        members: [...formattedAppended, ...prev.members],
      }));
    }
  };

  // --- BACKUP & RESTORE ---
  const restoreBackupData = (backupObject) => {
    if (!backupObject || !backupObject.members) {
      alert('Invalid backup file format.');
      return false;
    }
    setData({
      settings: backupObject.settings || data.settings,
      plans: backupObject.plans || data.plans,
      members: backupObject.members || [],
      payments: backupObject.payments || [],
      attendance: backupObject.attendance || {},
      invoices: backupObject.invoices || [],
    });
    alert('Backup restored successfully!');
    return true;
  };

  const resetToSampleData = () => {
    if (!window.confirm('Reset all data to default sample members? This will overwrite existing records.')) return;
    setData(prev => ({
      ...prev,
      members: getDefaultSampleMembers(),
      invoices: getDefaultSampleInvoices(),
      attendance: {},
    }));
  };

  return (
    <GymContext.Provider
      value={{
        settings: data.settings,
        plans: data.plans,
        members: data.members,
        attendance: data.attendance,
        invoices: data.invoices || [],
        activeTab,
        setActiveTab,
        // Modal states & controls
        isAddModalOpen,
        setIsAddModalOpen,
        editingMember,
        setEditingMember,
        selectedMember,
        setSelectedMember,
        isDetailsModalOpen,
        setIsDetailsModalOpen,
        receiptMember,
        setReceiptMember,
        isReceiptModalOpen,
        setIsReceiptModalOpen,
        isPaymentModalOpen,
        setIsPaymentModalOpen,
        paymentTargetMember,
        setPaymentTargetMember,
        isImportModalOpen,
        setIsImportModalOpen,
        isDateOverrideModalOpen,
        setIsDateOverrideModalOpen,
        // Time & Clock Protection
        clockWarning,
        isSyncingTime,
        timeSyncStatus,
        syncTimeWithInternet,
        applyManualDateOverride,
        // Methods
        addMember,
        updateMember,
        deleteMember,
        renewMembership,
        recordDuePayment,
        toggleAttendance,
        updateSettings,
        updatePlans,
        addInvoice,
        deleteInvoice,
        importMembersList,
        restoreBackupData,
        resetToSampleData,
      }}
    >
      {children}
    </GymContext.Provider>
  );
}

export function useGym() {
  const context = useContext(GymContext);
  if (!context) {
    throw new Error('useGym must be used within a GymProvider');
  }
  return context;
}
