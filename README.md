# 🏋️ Apex Gym Manager

> **Offline-First Windows Desktop Application** for small gyms, personal training studios, and fitness centers.
> Built with React 19 + Electron 34. No internet, no subscriptions, no cloud costs — ever.

---

## 💡 Why This Exists

Most gym management software costs **₹15,000/year** as a cloud subscription.
This software is a **one-time install** that runs entirely on the gym''s own computer — no monthly fees, no server bills, no WhatsApp API charges.

| | Cloud SaaS Software | Apex Gym Manager |
|---|---|---|
| Year 1 | ₹15,000 | ₹0 (open source) |
| Year 3 | ₹45,000 | ₹0 |
| **5-Year Total** | **₹75,000+** | **₹0** |
| Internet Required? | ✅ Yes | ❌ No |
| Monthly Fees? | ✅ Yes | ❌ No |

---

## ✨ Features

### 📊 Dashboard
- **4 Live KPI Cards**: Active Members, Expiring in 7 Days (amber alert), Total Pending Dues (₹), Today''s Check-ins
- **Urgent Action Center**: Members expiring soon or with dues, each with a 1-click WhatsApp Remind button
- **Instant Member Search**: Search by Name, Phone, or ID with filter pills (All / Active / Expiring / Expired / Has Dues)

### 👥 Member Management
- **Fast Registration Form**: Personal Info, Visual Plan Selector with auto expiry calculation, Payment/Discount breakdown
- **Member Profile Drawer**: Full profile, history, financial summary, inline renewal, and due payment collector
- **1-Click WhatsApp Reminders**: Pre-filled renewal and due messages via `wa.me` links — no API cost
- **Printable Receipts**: A4 and thermal printer support, gym branding, PDF save

### 📥 Excel & CSV Import / Export
- Import members from any `.xlsx`, `.xls`, or `.csv` spreadsheet
- **Smart Column Mapping**: Auto-detects varied headers (`Full Name` / `Member Name`, `Phone` / `Mobile`)
- **Live Preview Table**: Review detected rows before importing
- **Sample Template**: 1-click download of a pre-formatted Excel template
- **1-Click Export**: Download all records to a spreadsheet at any time

### 🧾 Invoices & Billing
- **Auto-Generated Invoices**: Recorded on join, renewal, and due payments automatically
- **Custom Invoices**: For walk-ins, Personal Training, lockers, or merchandise
- **WhatsApp Invoice Summary**: Send complete invoice breakdown to member''s WhatsApp

### 📅 Daily Attendance
- Date picker (defaults to today) + member search
- 1-click Check-In / Present toggle + real-time daily count

### 💳 Plans & Pricing Manager
- Create custom plans (name, duration, fee, description)
- Preloaded: 1 Month Basic, 3 Months Pro, 6 Months Elite, 1 Year VIP

### ⚙️ Settings & Backup
- Gym Name, Owner Contact, Address, Currency Symbol, Receipt Footer
- **1-Click JSON Backup**: Export full database to a timestamped file
- **1-Click JSON Restore**: Recover everything from any backup file instantly
- **Demo Data Reset**: Load sample data for testing

### 🛡️ Smart Clock Protection
- Detects broken PC clock (dead CMOS battery) and shows a warning banner
- Silent internet time sync when online
- Manual date override for the receptionist

### 📖 Built-in Owner''s Guide
- FAQ tab built into the app covering crash protection, WhatsApp workflows, printing, mobile Wi-Fi, and daily operations

---

## 🖥️ Platform Support

| Platform | Support | Method |
|---|---|---|
| **Windows 10 / 11** | ✅ Full | Run `Apex Gym Manager.exe` directly |
| **macOS (Intel / M1–M4)** | ✅ Full | `npm run build:mac` on a Mac → `.dmg` |
| **Linux (Ubuntu, Debian)** | ✅ Full | `electron-builder --linux` → `.AppImage` |
| **Mobile (Wi-Fi)** | ✅ Browser | Open `http://<PC_IP>:5173` on phone |

---

## 🚀 Getting Started

### Option A: Pre-built `.exe` (Windows, No Setup Required)
1. Download `Apex Gym Manager Setup 1.0.0.exe` from the [Releases](../../releases) page
2. Double-click and install (or use the portable `.exe` — no installation needed)
3. Done — no Node.js, no Git, no internet required

### Option B: Run from Source (Developers)

**Prerequisites**: Node.js 20+

```bash
# Clone the repository
git clone https://github.com/Kshitij-1234/GYM-MANAGER-MANAGEMENT-SYSTEM.git

# Install dependencies
cd GYM-MANAGER-MANAGEMENT-SYSTEM/frontend
npm install

# Run in browser (fastest)
npm run dev

# Run as native Electron desktop window
npm run electron:dev
```

### Build Production Executables
```bash
# Windows (.exe NSIS installer + portable)
npm run build:exe

# macOS (.dmg) — must run on a Mac
npm run build:mac
```

Output is placed in `frontend/release/`.

---

## 📁 Project Structure

```
GYM-MANAGER-MANAGEMENT-SYSTEM/
├── recap.md
└── frontend/
    ├── electron/
    │   ├── main.cjs                  # Electron main process
    │   └── preload.cjs               # Context bridge
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── Dashboard.jsx         # KPI cards, alerts, directory
    │   │   ├── MemberList.jsx        # Member list & export
    │   │   ├── MemberModal.jsx       # Add/edit member form
    │   │   ├── MemberDetailsModal.jsx
    │   │   ├── PaymentModal.jsx      # Collect dues
    │   │   ├── ReceiptModal.jsx      # Printable receipt
    │   │   ├── InvoiceManager.jsx    # Billing history
    │   │   ├── AttendanceTracker.jsx
    │   │   ├── PlanManager.jsx
    │   │   ├── SettingsTab.jsx       # Backup & restore
    │   │   └── HelpGuide.jsx
    │   ├── context/
    │   │   └── GymContext.jsx        # Central state & persistence
    │   ├── utils/
    │   │   ├── storage.js
    │   │   ├── dateUtils.js
    │   │   └── whatsappUtils.js
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── vite.config.js
    └── package.json
```

---

## 🔒 Data & Privacy

- All data is stored **locally** on the gym''s own computer using `localStorage`
- Zero data leaves the machine — no cloud sync, no analytics, no tracking
- **Backup**: Settings → Export Backup → save to OneDrive / USB pen drive

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| UI Framework | React 19 |
| Build Tool | Vite 8 |
| Desktop Shell | Electron 34 |
| Packaging | electron-builder 25 |
| Icons | lucide-react |
| Spreadsheet | SheetJS (xlsx) |
| Styling | Vanilla CSS |
| Storage | Browser localStorage |

---

## 📄 License

MIT — Free to use, modify, and distribute.
