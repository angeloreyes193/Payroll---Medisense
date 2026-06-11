// ui.js — Reusable UI helpers for Payroll Tracker

const UI = {

  // ── Toast Notifications ───────────────────────────────────────
  toast(msg, type = "info", duration = 4000) {
    const icons = { success: "✅", error: "❌", info: "ℹ️", warning: "⚠️" };
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.innerHTML = `<span>${icons[type] || "ℹ️"}</span><span>${msg}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.transition = "opacity .3s, transform .3s";
      el.style.opacity = "0";
      el.style.transform = "translateX(60px)";
      setTimeout(() => el.remove(), 300);
    }, duration);
  },

  // ── Spinner / Loading ─────────────────────────────────────────
  showLoading(containerId, message = "Loading…") {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = `
      <div class="loading-state">
        <div class="spinner"></div>
        <span>${message}</span>
      </div>`;
  },

  showError(containerId, message, retry = null) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = `
      <div class="empty-state">
        <div class="e-icon">❌</div>
        <h3>Something went wrong</h3>
        <p>${message}</p>
        ${retry ? `<button class="btn-view" style="margin-top:1rem" onclick="${retry}">🔄 Try Again</button>` : ""}
      </div>`;
  },

  // ── Format helpers ────────────────────────────────────────────
  formatDate(str) {
    if (!str) return "—";
    const d = new Date(str);
    if (isNaN(d)) return str;
    return d.toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" });
  },

  formatTime(str) {
    if (!str) return null;
    return str.trim();
  },

  formatDateRange(from, to) {
    const f = this.formatDate(from);
    const t = this.formatDate(to);
    if (f === "—" && t === "—") return "—";
    if (f === t) return f;
    return `${f} → ${t}`;
  },

  // ── Donut / mini chart via SVG ────────────────────────────────
  miniDonut(data, size = 80) {
    // data = [{value, color}]
    const total = data.reduce((s, d) => s + d.value, 0);
    if (total === 0) return `<svg width="${size}" height="${size}"><circle cx="${size/2}" cy="${size/2}" r="${size/2-4}" fill="none" stroke="#e2e8f0" stroke-width="8"/></svg>`;

    const cx = size / 2, cy = size / 2, r = size / 2 - 6;
    const circumference = 2 * Math.PI * r;
    let offset = 0;
    const slices = data.map(d => {
      const pct   = d.value / total;
      const dash  = pct * circumference;
      const gap   = circumference - dash;
      const rot   = (offset / total) * 360 - 90;
      offset     += d.value;
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none"
        stroke="${d.color}" stroke-width="10"
        stroke-dasharray="${dash} ${gap}"
        transform="rotate(${rot} ${cx} ${cy})"
        opacity="${d.value ? 1 : 0}"/>`;
    });

    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#f1f5f9" stroke-width="10"/>
      ${slices.join("")}
      <text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central"
        font-size="${size * 0.22}" font-weight="700" fill="#0f172a">${total}</text>
    </svg>`;
  },

  // ── Export to CSV ─────────────────────────────────────────────
  exportCSV(records, filename = "payroll-records.csv") {
    const headers = [
      "Name", "Branch", "Department", "Position",
      "Date Filed", "Period From", "Period To",
      "Time-Out", "Time-In", "Errand Place", "Status", "No Time In/Out"
    ];
    const rows = records.map(r => {
      const status = DATA.getStatus(r);
      return [
        r.name, r.branch, r.department, r.position,
        r.dateFiled, r.periodFrom, r.periodTo,
        r.timeOut, r.timeIn, r.errandPlace,
        DATA.STATUS_LABELS[status]?.label || status,
        r.noTimeInOut
      ].map(v => `"${(v || "").replace(/"/g, '""')}"`);
    });

    const csv  = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },

  // ── Print helpers ─────────────────────────────────────────────
  printTable(records, title = "Payroll Records") {
    const win = window.open("", "_blank");
    const rows = records.map(r => {
      const st = DATA.getStatus(r);
      const sl = DATA.STATUS_LABELS[st];
      return `<tr>
        <td>${r.name}</td>
        <td>${r.branch}</td>
        <td>${r.department}</td>
        <td>${r.dateFiled}</td>
        <td style="color:${r.timeOut ? '#166534' : '#991b1b'}">${r.timeOut || "—"}</td>
        <td style="color:${r.timeIn  ? '#166534' : '#991b1b'}">${r.timeIn  || "—"}</td>
        <td style="color:${sl.text};background:${sl.bg};padding:2px 8px;border-radius:4px">${sl.label}</td>
      </tr>`;
    }).join("");

    win.document.write(`<!DOCTYPE html><html><head><title>${title}</title>
    <style>
      body{font-family:Arial,sans-serif;font-size:11px;padding:20px}
      h2{margin-bottom:4px}p{color:#666;margin-bottom:12px}
      table{width:100%;border-collapse:collapse}
      th,td{border:1px solid #ddd;padding:6px 8px;text-align:left}
      th{background:#f1f5f9;font-weight:700}
      @media print{body{padding:0}}
    </style></head><body>
    <h2>${title}</h2>
    <p>Generated: ${new Date().toLocaleString("en-PH")} · ${records.length} records</p>
    <table>
      <thead><tr>
        <th>Name</th><th>Branch</th><th>Department</th>
        <th>Date Filed</th><th>Time-Out</th><th>Time-In</th><th>Status</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    </body></html>`);
    win.document.close();
    win.print();
  },
};
