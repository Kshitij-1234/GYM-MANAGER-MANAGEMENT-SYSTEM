import { addDays, getTodayDateString } from './dateUtils';

const KEYS = {
  SETTINGS: 'gym_settings_v1',
  PLANS: 'gym_plans_v1',
  MEMBERS: 'gym_members_v1',
  PAYMENTS: 'gym_payments_v1',
  ATTENDANCE: 'gym_attendance_v1',
  INVOICES: 'gym_invoices_v1',
};

const DEFAULT_SETTINGS = {
  gymName: 'Apex Fitness Club',
  ownerName: 'Alex Mercer',
  phone: '9876543210',
  email: 'contact@apexfitness.com',
  address: 'Shop 12, Ground Floor, Central Plaza, Main Street',
  currency: '₹',
  receiptFooter: 'Thank you for choosing Apex Fitness! Keep pushing your limits.',
  terms: '1. Fees once paid are strictly non-refundable.\n2. Gym equipment must be handled with care.\n3. Please carry your personal workout towel.',
};

const DEFAULT_PLANS = [
  {
    id: 'plan_1m',
    name: '1 Month Standard',
    durationDays: 30,
    price: 1500,
    description: 'Full gym & cardio floor access',
  },
  {
    id: 'plan_3m',
    name: '3 Months Pro',
    durationDays: 90,
    price: 4000,
    description: 'Gym access + custom diet guidance',
  },
  {
    id: 'plan_6m',
    name: '6 Months Elite',
    durationDays: 180,
    price: 7500,
    description: 'All-inclusive + locker access',
  },
  {
    id: 'plan_12m',
    name: '1 Year VIP',
    durationDays: 365,
    price: 13500,
    description: 'Unlimited access + 2 PT sessions/mo',
  },
];

export function getDefaultSampleMembers() {
  const today = getTodayDateString();
  return [
    {
      id: 'MEM-1001',
      name: 'Rohan Sharma',
      phone: '9876543210',
      gender: 'Male',
      age: 26,
      joinDate: addDays(today, -60),
      planId: 'plan_3m',
      planName: '3 Months Pro',
      startDate: addDays(today, -60),
      endDate: addDays(today, 30), // Active (30 days left)
      totalAmount: 4000,
      paidAmount: 4000,
      dueAmount: 0,
      paymentMode: 'UPI',
      notes: 'Focus on weight loss and HIIT.',
    },
    {
      id: 'MEM-1002',
      name: 'Priya Patel',
      phone: '9812345678',
      gender: 'Female',
      age: 23,
      joinDate: addDays(today, -27),
      planId: 'plan_1m',
      planName: '1 Month Standard',
      startDate: addDays(today, -27),
      endDate: addDays(today, 3), // Expiring in 3 days!
      totalAmount: 1500,
      paidAmount: 1500,
      dueAmount: 0,
      paymentMode: 'Cash',
      notes: 'Morning batch 6 AM.',
    },
    {
      id: 'MEM-1003',
      name: 'Vikram Malhotra',
      phone: '9988776655',
      gender: 'Male',
      age: 31,
      joinDate: addDays(today, -35),
      planId: 'plan_1m',
      planName: '1 Month Standard',
      startDate: addDays(today, -35),
      endDate: addDays(today, -5), // Expired 5 days ago
      totalAmount: 1500,
      paidAmount: 1500,
      dueAmount: 0,
      paymentMode: 'UPI',
      notes: 'Needs follow-up for renewal.',
    },
    {
      id: 'MEM-1004',
      name: 'Ananya Verma',
      phone: '9765432109',
      gender: 'Female',
      age: 28,
      joinDate: addDays(today, -15),
      planId: 'plan_6m',
      planName: '6 Months Elite',
      startDate: addDays(today, -15),
      endDate: addDays(today, 165),
      totalAmount: 7500,
      paidAmount: 5000,
      dueAmount: 2500, // Due pending!
      paymentMode: 'Card',
      notes: 'Remaining balance due next week.',
    },
  ];
}

export function getDefaultSampleInvoices() {
  const today = getTodayDateString();
  return [
    {
      id: 'INV-1001',
      invoiceNumber: 'INV-1001-2026',
      date: addDays(today, -60),
      memberId: 'MEM-1001',
      memberName: 'Rohan Sharma',
      phone: '9876543210',
      itemName: '3 Months Pro Membership',
      startDate: addDays(today, -60),
      endDate: addDays(today, 30),
      totalAmount: 4000,
      discount: 0,
      paidAmount: 4000,
      dueAmount: 0,
      paymentMode: 'UPI',
    },
    {
      id: 'INV-1002',
      invoiceNumber: 'INV-1002-2026',
      date: addDays(today, -27),
      memberId: 'MEM-1002',
      memberName: 'Priya Patel',
      phone: '9812345678',
      itemName: '1 Month Standard Membership',
      startDate: addDays(today, -27),
      endDate: addDays(today, 3),
      totalAmount: 1500,
      discount: 0,
      paidAmount: 1500,
      dueAmount: 0,
      paymentMode: 'Cash',
    },
    {
      id: 'INV-1003',
      invoiceNumber: 'INV-1003-2026',
      date: addDays(today, -15),
      memberId: 'MEM-1004',
      memberName: 'Ananya Verma',
      phone: '9765432109',
      itemName: '6 Months Elite Membership',
      startDate: addDays(today, -15),
      endDate: addDays(today, 165),
      totalAmount: 7500,
      discount: 0,
      paidAmount: 5000,
      dueAmount: 2500,
      paymentMode: 'Card',
    },
  ];
}

export function loadGymData() {
  try {
    const settingsStr = localStorage.getItem(KEYS.SETTINGS);
    const plansStr = localStorage.getItem(KEYS.PLANS);
    const membersStr = localStorage.getItem(KEYS.MEMBERS);
    const paymentsStr = localStorage.getItem(KEYS.PAYMENTS);
    const attendanceStr = localStorage.getItem(KEYS.ATTENDANCE);
    const invoicesStr = localStorage.getItem(KEYS.INVOICES);

    const settings = settingsStr ? JSON.parse(settingsStr) : DEFAULT_SETTINGS;
    const plans = plansStr ? JSON.parse(plansStr) : DEFAULT_PLANS;
    const members = membersStr ? JSON.parse(membersStr) : getDefaultSampleMembers();
    const payments = paymentsStr ? JSON.parse(paymentsStr) : [];
    const attendance = attendanceStr ? JSON.parse(attendanceStr) : {};
    const invoices = invoicesStr ? JSON.parse(invoicesStr) : getDefaultSampleInvoices();

    // Initial save if first time
    if (!settingsStr) localStorage.setItem(KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    if (!plansStr) localStorage.setItem(KEYS.PLANS, JSON.stringify(DEFAULT_PLANS));
    if (!membersStr) localStorage.setItem(KEYS.MEMBERS, JSON.stringify(members));
    if (!invoicesStr) localStorage.setItem(KEYS.INVOICES, JSON.stringify(invoices));

    return { settings, plans, members, payments, attendance, invoices };
  } catch (err) {
    console.error('Failed to load from storage:', err);
    return {
      settings: DEFAULT_SETTINGS,
      plans: DEFAULT_PLANS,
      members: getDefaultSampleMembers(),
      payments: [],
      attendance: {},
      invoices: getDefaultSampleInvoices(),
    };
  }
}

export function saveGymData({ settings, plans, members, payments, attendance, invoices }) {
  try {
    if (settings) localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    if (plans) localStorage.setItem(KEYS.PLANS, JSON.stringify(plans));
    if (members) localStorage.setItem(KEYS.MEMBERS, JSON.stringify(members));
    if (payments) localStorage.setItem(KEYS.PAYMENTS, JSON.stringify(payments));
    if (attendance) localStorage.setItem(KEYS.ATTENDANCE, JSON.stringify(attendance));
    if (invoices) localStorage.setItem(KEYS.INVOICES, JSON.stringify(invoices));
  } catch (err) {
    console.error('Failed to save to storage:', err);
  }
}

/**
 * 1-Click JSON Database Export
 */
export function exportFullBackupJSON() {
  const data = loadGymData();
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `Gym_Backup_${timestamp}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * 1-Click CSV Export for Excel
 */
export function exportMembersToCSV(members) {
  if (!members || !members.length) {
    alert('No member records to export.');
    return;
  }

  const headers = ['Member ID', 'Name', 'Phone', 'Gender', 'Age', 'Join Date', 'Plan', 'Start Date', 'End Date', 'Total (INR)', 'Paid (INR)', 'Due (INR)', 'Payment Mode', 'Notes'];
  
  const rows = members.map(m => [
    `"${m.id || ''}"`,
    `"${(m.name || '').replace(/"/g, '""')}"`,
    `"${m.phone || ''}"`,
    `"${m.gender || ''}"`,
    `"${m.age || ''}"`,
    `"${m.joinDate || ''}"`,
    `"${(m.planName || '').replace(/"/g, '""')}"`,
    `"${m.startDate || ''}"`,
    `"${m.endDate || ''}"`,
    `"${m.totalAmount || 0}"`,
    `"${m.paidAmount || 0}"`,
    `"${m.dueAmount || 0}"`,
    `"${m.paymentMode || ''}"`,
    `"${(m.notes || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `Gym_Members_${getTodayDateString()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
