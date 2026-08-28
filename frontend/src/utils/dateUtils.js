/**
 * Utility functions for date calculations, expiry checks, internet time sync, and formatting
 */

// Global offset in milliseconds if PC clock differs from real-world time
let systemTimeOffsetMs = 0;
let manualOverrideDateStr = null;

export function setSystemTimeOffset(offsetMs) {
  systemTimeOffsetMs = offsetMs;
}

export function setManualOverrideDate(dateStr) {
  manualOverrideDateStr = dateStr;
}

export function getTodayDateString() {
  if (manualOverrideDateStr) {
    return manualOverrideDateStr;
  }
  const now = new Date(Date.now() + systemTimeOffsetMs);
  return now.toISOString().split('T')[0];
}

export function formatDate(dateString) {
  if (!dateString) return '-';
  try {
    const [year, month, day] = dateString.split('-');
    if (!year || !month || !day) return dateString;
    const date = new Date(parseInt(year, 10), parseInt(month, 10) - 1, parseInt(day, 10));
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function addDays(dateString, days) {
  if (!dateString) return getTodayDateString();
  const [year, month, day] = dateString.split('-');
  const date = new Date(parseInt(year, 10), parseInt(month, 10) - 1, parseInt(day, 10));
  date.setDate(date.getDate() + parseInt(days, 10));
  return date.toISOString().split('T')[0];
}

export function calculateDaysRemaining(endDateString) {
  if (!endDateString) return 0;
  
  const todayStr = getTodayDateString();
  const [todayY, todayM, todayD] = todayStr.split('-');
  const today = new Date(parseInt(todayY, 10), parseInt(todayM, 10) - 1, parseInt(todayD, 10));
  today.setHours(0, 0, 0, 0);

  const [year, month, day] = endDateString.split('-');
  const end = new Date(parseInt(year, 10), parseInt(month, 10) - 1, parseInt(day, 10));
  end.setHours(0, 0, 0, 0);

  const diffTime = end.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function getMemberStatus(endDateString) {
  const daysLeft = calculateDaysRemaining(endDateString);
  
  if (daysLeft < 0) {
    return {
      type: 'expired',
      label: 'Expired',
      daysLeft,
      badgeClass: 'badge-expired',
    };
  }
  
  if (daysLeft <= 7) {
    return {
      type: 'expiring',
      label: daysLeft === 0 ? 'Expires Today' : `Expires in ${daysLeft}d`,
      daysLeft,
      badgeClass: 'badge-expiring',
    };
  }

  return {
    type: 'active',
    label: `${daysLeft} days left`,
    daysLeft,
    badgeClass: 'badge-active',
  };
}

/**
 * Finds the latest recorded date in the entire database (members, invoices)
 */
export function getLatestDatabaseDate(members = [], invoices = []) {
  let latest = '2000-01-01';

  members.forEach(m => {
    if (m.joinDate && m.joinDate > latest) latest = m.joinDate;
    if (m.startDate && m.startDate > latest) latest = m.startDate;
  });

  invoices.forEach(inv => {
    if (inv.date && inv.date > latest) latest = inv.date;
  });

  return latest === '2000-01-01' ? null : latest;
}

/**
 * Attempts to fetch true world time from reliable public endpoints with 3s timeout
 */
export async function fetchInternetDate() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3000);

  try {
    // Fast public time endpoint
    const response = await fetch('https://worldtimeapi.org/api/timezone/Etc/UTC', {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) throw new Error('Time server response not OK');
    const data = await response.json();
    
    if (data && data.datetime) {
      const serverDate = new Date(data.datetime);
      const localDate = new Date();
      const offsetMs = serverDate.getTime() - localDate.getTime();
      return {
        success: true,
        dateString: data.datetime.split('T')[0],
        offsetMs,
      };
    }
  } catch (err) {
    clearTimeout(timeoutId);
  }

  return { success: false, error: 'Could not connect to internet time server.' };
}
