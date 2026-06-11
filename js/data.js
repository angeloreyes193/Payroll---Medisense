// data.js — Google Sheets CSV fetcher & processor

const DATA = {
  CSV_URL:
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vTg41w2UPnxpzf-FDLEB_1AfGZgZWJ_OQ6nTetaXX66rbkFmeVHo0vWHbOxlbv1Iv7YTH1WKDfFGoFZ/pub?output=csv",

  _cache: null,

  async fetchAll(forceRefresh = false) {
    if (this._cache && !forceRefresh) return this._cache;

    const res = await fetch(this.CSV_URL);
    if (!res.ok) throw new Error("Failed to fetch data from Google Sheets.");
    const text = await res.text();
    this._cache = this.parseCSV(text);
    return this._cache;
  },

  parseCSV(text) {
    const lines = text.trim().split("\n");
    const headers = this._splitCSVLine(lines[0]).map(h => h.trim().replace(/^"|"$/g, ""));

    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const vals = this._splitCSVLine(lines[i]);
      if (vals.length < 2) continue;
      const row = {};
      headers.forEach((h, idx) => {
        row[h] = (vals[idx] || "").trim().replace(/^"|"$/g, "");
      });
      rows.push(row);
    }
    return { headers, rows };
  },

  _splitCSVLine(line) {
    const result = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') {
        inQuotes = !inQuotes;
      } else if (c === "," && !inQuotes) {
        result.push(cur);
        cur = "";
      } else {
        cur += c;
      }
    }
    result.push(cur);
    return result;
  },

  // Normalize keys used throughout the app
  normalizeRow(row) {
    return {
      timestamp:     row["Timestamp"] || "",
      dateFiled:     row["DATE FILED"] || "",
      name:          row['NAME (SURNAME, FIRST NAME, MI) '] || row["NAME (SURNAME, FIRST NAME, MI)"] || "",
      branch:        row["BRANCH "] || row["BRANCH"] || "",
      position:      row["POSITION"] || "",
      department:    row["DEPARTMENT"] || "",
      errandPlace:   row["ERRAND PLACE/AREA"] || "",
      periodFrom:    row["PERIOD COVERED FROM"] || "",
      periodTo:      row["PERIOD COVERED TO"] || "",
      timeOut:       row["TIME-OUT"] || "",
      timeIn:        row["TIME-IN"] || "",
      noTimeInOut:   row["NO TIME IN/OUT "] || row["NO TIME IN/OUT"] || "",
    };
  },

  async getRecords(forceRefresh = false) {
    const { rows } = await this.fetchAll(forceRefresh);
    return rows.map(r => this.normalizeRow(r));
  },

  // Status logic: flag missing time-in or time-out
  getStatus(record) {
    const noFlag = record.noTimeInOut.trim().toUpperCase();
    const hasOut = record.timeOut.trim() !== "";
    const hasIn  = record.timeIn.trim()  !== "";

    if (noFlag === "YES" || noFlag === "TRUE" || noFlag === "1") {
      return "no-record";   // Red — explicitly flagged
    }
    if (!hasOut && !hasIn) return "missing-both";   // Red
    if (!hasOut)           return "missing-timeout"; // Orange
    if (!hasIn)            return "missing-timein";  // Yellow
    return "complete";                               // Green
  },

  STATUS_LABELS: {
    "complete":        { label: "Complete",          color: "#22c55e", bg: "#dcfce7", text: "#166534" },
    "missing-timein":  { label: "Missing Time-In",   color: "#eab308", bg: "#fef9c3", text: "#854d0e" },
    "missing-timeout": { label: "Missing Time-Out",  color: "#f97316", bg: "#ffedd5", text: "#9a3412" },
    "missing-both":    { label: "No Time Records",   color: "#ef4444", bg: "#fee2e2", text: "#991b1b" },
    "no-record":       { label: "No Time In/Out",    color: "#dc2626", bg: "#fce7f3", text: "#9d174d" },
  },

  // Aggregate stats for a set of records
  computeStats(records) {
    const byDate       = {};
    const byDept       = {};
    const byBranch     = {};
    const byStatus     = { complete: 0, "missing-timein": 0, "missing-timeout": 0, "missing-both": 0, "no-record": 0 };

    for (const r of records) {
      const status = this.getStatus(r);
      byStatus[status] = (byStatus[status] || 0) + 1;

      const dateKey = r.dateFiled || r.periodFrom || "Unknown";
      byDate[dateKey]       = (byDate[dateKey] || 0) + 1;
      byDept[r.department]  = (byDept[r.department] || 0) + 1;
      byBranch[r.branch]    = (byBranch[r.branch] || 0) + 1;
    }

    return { total: records.length, byDate, byDept, byBranch, byStatus };
  },

  // Filter helpers
  getUniqueValues(records, field) {
    return [...new Set(records.map(r => r[field]).filter(Boolean))].sort();
  },

  filterRecords(records, filters) {
    return records.filter(r => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const haystack = `${r.name} ${r.branch} ${r.department} ${r.position} ${r.errandPlace}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (filters.branch     && r.branch     !== filters.branch)     return false;
      if (filters.department && r.department !== filters.department) return false;
      if (filters.position   && r.position   !== filters.position)   return false;
      if (filters.status) {
        if (this.getStatus(r) !== filters.status) return false;
      }
      if (filters.dateFrom || filters.dateTo) {
        // Try to parse date from dateFiled or periodFrom
        const raw = r.dateFiled || r.periodFrom || "";
        const d   = new Date(raw);
        if (!isNaN(d)) {
          if (filters.dateFrom && d < new Date(filters.dateFrom)) return false;
          if (filters.dateTo   && d > new Date(filters.dateTo))   return false;
        }
      }
      return true;
    });
  },
};
