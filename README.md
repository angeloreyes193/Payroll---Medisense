# 📋 Payroll Tracker System

A multi-file attendance tracking web app for payroll processing, powered by a Google Sheets CSV as its live database.

---

## 📁 File Structure

```
payroll-tracker/
├── index.html          ← Login page (entry point)
├── dashboard.html      ← Main app (Dashboard, Records, Alerts, Summary)
├── css/
│   ├── styles.css      ← Full design system & all component styles
│   └── print.css       ← Print-specific overrides
└── js/
    ├── auth.js         ← Session authentication module
    ├── data.js         ← Google Sheets CSV fetcher, parser & filter engine
    └── ui.js           ← Reusable UI helpers (toast, export, print, charts)
```

---

## 🚀 How to Use

1. **Open `index.html`** in any modern browser (Chrome, Firefox, Edge, Safari).
2. **Log in** with one of the demo credentials below.
3. You'll land on the **Dashboard** — live data loads automatically from Google Sheets.

> ⚠️ Requires internet access to fetch the Google Sheets CSV.

---

## 🔐 Demo Credentials

| Username  | Password    | Role           |
|-----------|-------------|----------------|
| `admin`   | `Admin@2025`| Administrator  |
| `hr`      | `HR@2025`   | HR Officer     |
| `payroll` | `Pay@2025`  | Payroll Staff  |

---

## ✨ Features

### Authentication
- Login gate before any data is accessible
- Session stored in `sessionStorage` (auto-cleared on tab close)
- Role-aware user display in sidebar

### Dashboard
- Summary stats: total records, complete, missing time-in, missing time-out, no records
- Records by branch and department (bar charts)
- Status mix donut chart
- Recent records needing attention

### All Records
- Full searchable, filterable, sortable table
- **Search bar** — finds across name, branch, department, position, errand place
- **Filters**: branch, department, position, status, date from, date to
- **Active filter tags** — click × to remove individual filters
- **Sortable columns** — click any header to sort ascending/descending
- **Pagination** — configurable rows per page (15, 25, 50, 100)

### Alerts Page
- Shows only records with missing time-in, time-out, or no records at all
- Badge on sidebar shows total alert count
- Same search/filter/sort capabilities

### Summary Page
- Breakdown tables by branch, department, and date filed
- Percentage distribution with visual bars
- Filterable by branch, department, and date range

### View Button (Modal)
- Full employee detail: all fields displayed
- **Count of entries** for that employee across all records
- **Status breakdown donut** (complete vs incomplete vs missing)
- **By branch / department** breakdown for that employee
- **Full history table** — all entries listed with time-in/time-out colored red/green
- Current record highlighted in the history table
- Per-employee CSV export

### Color Coding
| Color  | Meaning                          |
|--------|----------------------------------|
| 🟢 Green  | Complete — both time-in and time-out present |
| 🟡 Yellow | Missing Time-In only              |
| 🟠 Orange | Missing Time-Out only             |
| 🔴 Red    | Both times absent                 |
| 🩷 Pink   | Explicitly flagged No Time In/Out |

### Export & Print
- **Export CSV** — downloads current filtered records
- **Print** — opens a clean print-ready view
- Per-employee export from the modal

---

## 🔧 Customization

### Change credentials
Edit the `users` array in `js/auth.js`.

### Change data source
Update `CSV_URL` in `js/data.js` with your own published Google Sheet CSV URL.

### Add more roles/pages
Add nav items in `dashboard.html` sidebar and a `case` in `APP.renderCurrentPage()`.

---

## 🌐 Data Source

Live Google Sheets CSV:
```
https://docs.google.com/spreadsheets/d/e/2PACX-1vTg41w2UPnxpzf-FDLEB_1AfGZgZWJ_OQ6nTetaXX66rbkFmeVHo0vWHbOxlbv1Iv7YTH1WKDfFGoFZ/pub?output=csv
```

### Expected columns
`Timestamp · DATE FILED · NAME · BRANCH · POSITION · DEPARTMENT · ERRAND PLACE/AREA · PERIOD COVERED FROM · PERIOD COVERED TO · TIME-OUT · TIME-IN · NO TIME IN/OUT`
