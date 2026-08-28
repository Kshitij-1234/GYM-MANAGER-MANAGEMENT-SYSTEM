/**
 * Direct WhatsApp Link Generator for Reminders (Zero API cost)
 */

export function cleanPhoneNumber(phone) {
  if (!phone) return '';
  // Remove spaces, hyphens, brackets
  const cleaned = phone.replace(/[^0-9]/g, '');
  // Default to India country code 91 if 10 digits
  if (cleaned.length === 10) {
    return `91${cleaned}`;
  }
  return cleaned;
}

export function generateExpiryWhatsAppUrl(member, gymSettings) {
  const phone = cleanPhoneNumber(member.phone);
  if (!phone) return '';

  const gymName = gymSettings?.gymName || 'Our Gym';
  const currency = gymSettings?.currency || '₹';
  
  let message = `Hello ${member.name}! 👋\n\n`;
  message += `This is a friendly reminder from *${gymName}* regarding your gym membership.\n\n`;
  message += `• *Plan:* ${member.planName || 'Gym Membership'}\n`;
  message += `• *Valid Till:* ${member.endDate}\n`;

  if (member.dueAmount > 0) {
    message += `• *Pending Balance:* ${currency}${member.dueAmount}\n`;
  }

  message += `\nPlease visit the reception to renew your membership and continue your fitness journey! 💪\n\n`;
  message += `Thank you,\n*${gymName}*`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function generateDueWhatsAppUrl(member, gymSettings) {
  const phone = cleanPhoneNumber(member.phone);
  if (!phone) return '';

  const gymName = gymSettings?.gymName || 'Our Gym';
  const currency = gymSettings?.currency || '₹';

  let message = `Hello ${member.name}! 👋\n\n`;
  message += `This is a reminder from *${gymName}* regarding your pending fee balance of *${currency}${member.dueAmount}*.\n\n`;
  message += `Kindly clear the dues at your earliest convenience.\n\n`;
  message += `Thank you,\n*${gymName}*`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
