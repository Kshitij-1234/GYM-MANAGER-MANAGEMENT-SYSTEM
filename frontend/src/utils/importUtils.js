import * as XLSX from 'xlsx';
import { getTodayDateString, addDays } from './dateUtils';

/**
 * Normalizes varied spreadsheet header names to our schema keys
 */
function normalizeRow(row) {
  const normalized = {};

  // Standardize keys (lowercase and remove spaces/special chars)
  const entryMap = {};
  Object.keys(row).forEach(key => {
    const cleanKey = key.toLowerCase().replace(/[^a-z0-9]/g, '');
    entryMap[cleanKey] = row[key];
  });

  // Name
  normalized.name = 
    entryMap['name'] || 
    entryMap['fullname'] || 
    entryMap['membername'] || 
    entryMap['customername'] || 
    entryMap['clientname'] || 
    '';

  // Phone
  const rawPhone = 
    entryMap['phone'] || 
    entryMap['phonenumber'] || 
    entryMap['mobile'] || 
    entryMap['mobilenumber'] || 
    entryMap['contact'] || 
    entryMap['contactnumber'] || 
    entryMap['whatsapp'] || 
    '';
  normalized.phone = String(rawPhone).trim();

  // Gender
  normalized.gender = entryMap['gender'] || entryMap['sex'] || 'Male';

  // Age
  normalized.age = entryMap['age'] || entryMap['dob'] || '';

  // Plan
  normalized.planName = 
    entryMap['plan'] || 
    entryMap['planname'] || 
    entryMap['package'] || 
    entryMap['packagename'] || 
    entryMap['membership'] || 
    '1 Month Standard';

  // Dates
  const today = getTodayDateString();
  normalized.joinDate = entryMap['joindate'] || entryMap['joiningdate'] || today;
  normalized.startDate = entryMap['startdate'] || entryMap['fromdate'] || entryMap['membershipstart'] || today;
  normalized.endDate = entryMap['enddate'] || entryMap['expirydate'] || entryMap['todate'] || entryMap['validtill'] || addDays(today, 30);

  // Financials
  const total = Number(entryMap['total'] || entryMap['totalamount'] || entryMap['fee'] || entryMap['price'] || entryMap['amount'] || 1500);
  const paid = Number(entryMap['paid'] || entryMap['paidamount'] || entryMap['amountpaid'] || total);
  const due = Number(entryMap['due'] || entryMap['dueamount'] || entryMap['balance'] || entryMap['pending'] || Math.max(0, total - paid));

  normalized.totalAmount = total;
  normalized.paidAmount = paid;
  normalized.dueAmount = due;
  normalized.paymentMode = entryMap['paymentmode'] || entryMap['mode'] || entryMap['paymenttype'] || 'Cash';
  normalized.notes = entryMap['notes'] || entryMap['remarks'] || entryMap['comments'] || '';

  return normalized;
}

/**
 * Reads any Excel (.xlsx, .xls) or CSV file and returns standardized member records
 */
export async function parseSpreadsheetFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });

        // Get first sheet
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        // Parse to JSON rows
        const rawJsonRows = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

        if (!rawJsonRows || rawJsonRows.length === 0) {
          reject(new Error('The uploaded file contains no data rows.'));
          return;
        }

        // Normalize rows and filter out empty names
        const validMembers = [];
        rawJsonRows.forEach((row, index) => {
          const normalized = normalizeRow(row);
          if (normalized.name && String(normalized.name).trim()) {
            validMembers.push({
              id: `MEM-${1000 + index + 1}`,
              ...normalized,
            });
          }
        });

        if (validMembers.length === 0) {
          reject(new Error('No valid member records found. Please ensure the file has a "Name" column.'));
          return;
        }

        resolve(validMembers);
      } catch (err) {
        reject(new Error(`Failed to parse file: ${err.message}`));
      }
    };

    reader.onerror = () => reject(new Error('File reading error.'));
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Generates and downloads a clean sample Excel (.xlsx) template for the gym owner
 */
export function downloadSampleExcelTemplate() {
  const sampleData = [
    {
      'Name': 'Rahul Sharma',
      'Phone': '9876543210',
      'Gender': 'Male',
      'Age': 26,
      'Plan': '3 Months Pro',
      'Start Date': '2026-08-01',
      'End Date': '2026-11-01',
      'Total Amount': 4000,
      'Paid Amount': 4000,
      'Due Amount': 0,
      'Payment Mode': 'UPI',
      'Notes': 'Morning batch',
    },
    {
      'Name': 'Priya Patel',
      'Phone': '9812345678',
      'Gender': 'Female',
      'Age': 24,
      'Plan': '1 Month Standard',
      'Start Date': '2026-08-15',
      'End Date': '2026-09-15',
      'Total Amount': 1500,
      'Paid Amount': 1000,
      'Due Amount': 500,
      'Payment Mode': 'Cash',
      'Notes': 'Cardio focus',
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Gym Members');
  XLSX.writeFile(workbook, 'Gym_Members_Import_Template.xlsx');
}
