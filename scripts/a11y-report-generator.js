#!/usr/bin/env node
/**
 * a11y-report-generator.js — Template 2: HTML report (cover + summary + violation details)
 *
 * Usage:
 *   node a11y-report-generator.js report1.json report2.json ... > report.html
 *   node a11y-report-generator.js *.json > report.html
 *
 * Then open report.html in Chrome/Edge → Ctrl+P → Save as PDF
 * (enable Background Graphics, set Margins to None)
 */

const fs   = require("fs");
const path = require("path");

// ── 1. LOAD & MERGE ALL INPUT FILES ─────────────────────────────────────────

const files = process.argv.slice(2);
if (!files.length) {
  console.error("Usage: node a11y-report-generator.js file1.json [file2.json ...]");
  process.exit(1);
}

function mergeReports(sources) {
  const merged = {};
  sources.forEach(src => {
    Object.entries(src).forEach(([ruleId, pages]) => {
      if (!merged[ruleId]) merged[ruleId] = {};
      Object.entries(pages).forEach(([pageName, data]) => {
        // Normalise targets to a flat string array
        const incomingTargets = (data.target || []).map(t => Array.isArray(t) ? t[0] : t);
        if (!merged[ruleId][pageName]) {
          merged[ruleId][pageName] = {
            ...data,
            pageName,
            target: incomingTargets,
          };
        } else {
          // Deduplicate targets across runs
          const existing = new Set(merged[ruleId][pageName].target);
          incomingTargets.forEach(t => existing.add(t));
          merged[ruleId][pageName].target = [...existing];
          merged[ruleId][pageName].count  = merged[ruleId][pageName].target.length;
        }
      });
    });
  });
  return merged;
}

const sources = files.map(f => {
  try {
    return JSON.parse(fs.readFileSync(path.resolve(f), "utf8"));
  } catch (e) {
    console.error(`Failed to read ${f}: ${e.message}`);
    process.exit(1);
  }
});

const data = mergeReports(sources);

// ── 2. COMPUTE STATS ─────────────────────────────────────────────────────────

const totalRules    = Object.keys(data).length;
const totalPages    = Object.values(data).reduce((s, p) => s + Object.keys(p).length, 0);
const totalElements = Object.values(data).reduce((s, p) =>
  s + Object.values(p).reduce((s2, pg) => s2 + pg.count, 0), 0);

const date = new Date().toLocaleDateString("en-GB", {
  day: "numeric", month: "long", year: "numeric",
});

// ── 3. HELPERS ───────────────────────────────────────────────────────────────

const IMPACT_COLORS = {
  critical: { bg: "#fef2f2", border: "#fecaca", text: "#dc2626" },
  serious:  { bg: "#fff7ed", border: "#fed7aa", text: "#c2410c" },
  moderate: { bg: "#fffbeb", border: "#fde68a", text: "#b45309" },
  minor:    { bg: "#eff6ff", border: "#bfdbfe", text: "#1d4ed8" },
};

function badge(impact) {
  const c = IMPACT_COLORS[impact] || IMPACT_COLORS.minor;
  return `<span style="display:inline-flex;align-items:center;padding:2px 9px;border-radius:20px;` +
    `font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;` +
    `background:${c.bg};color:${c.text};border:1px solid ${c.border}">${impact}</span>`;
}

function pill(value) {
  return `<span style="background:#f1f5f9;border:1px solid #e2e8f0;border-radius:20px;` +
    `padding:2px 10px;font-size:11px;font-weight:600;color:#64748b">${value}</span>`;
}

function chip(text) {
  return `<span style="display:inline-block;max-width:460px;overflow:hidden;text-overflow:ellipsis;` +
    `white-space:nowrap;background:#f1f5f9;border:1px solid #e2e8f0;border-radius:4px;` +
    `padding:1px 7px;font-family:monospace;font-size:9px;color:#475569;margin:2px 2px 0 0">${text}</span>`;
}

// ── 4. RENDER SECTIONS ───────────────────────────────────────────────────────

function renderCover() {
  const stats = [
    ["Violation Types", totalRules],
    ["Affected Pages",  totalPages],
    ["Elements Affected", totalElements],
  ];
  return `
<div style="width:100%;min-height:100vh;background:linear-gradient(135deg,#0f172a 0%,#1e293b 50%,#312e81 100%);
  color:white;display:flex;flex-direction:column;justify-content:space-between;
  padding:18mm 16mm;page-break-after:always">

  <div style="display:flex;align-items:center;gap:10px;font-size:13px;font-weight:600;opacity:0.7">
    <div style="width:30px;height:30px;background:#6366f1;border-radius:8px;
      display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800">A</div>
    Accessibility Audit Report
  </div>

  <div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding:20mm 0 10mm">
    <div style="display:inline-flex;align-items:center;background:rgba(99,102,241,0.25);
      border:1px solid rgba(99,102,241,0.4);color:#a5b4fc;padding:4px 14px;border-radius:20px;
      font-size:11px;font-weight:500;letter-spacing:0.05em;text-transform:uppercase;
      width:fit-content;margin-bottom:18px">⚠ WCAG 2 AA Compliance</div>

    <h1 style="font-size:42px;font-weight:800;line-height:1.15;margin-bottom:16px">
      Accessibility<br><span style="color:#a5b4fc">Violations</span><br>Report
    </h1>
    <p style="font-size:16px;opacity:0.6;max-width:420px;line-height:1.6">
      A comprehensive audit of accessibility issues grouped by violation type for actionable remediation.
    </p>

    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:36px;max-width:480px">
      ${stats.map(([label, val]) => `
      <div style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);
        border-radius:12px;padding:18px 14px">
        <div style="font-size:30px;font-weight:800;color:#a5b4fc">${val}</div>
        <div style="font-size:10px;opacity:0.55;margin-top:3px;text-transform:uppercase;
          letter-spacing:0.05em">${label}</div>
      </div>`).join("")}
    </div>
  </div>

  <div style="display:flex;justify-content:space-between;padding-top:16px;
    border-top:1px solid rgba(255,255,255,0.12);font-size:11px;opacity:0.5">
    <span>Sources: ${files.map(f => path.basename(f)).join(", ")}</span>
    <span>${date}</span>
    <span>WCAG 2.1 AA Standard</span>
  </div>
</div>`;
}

function renderSummary() {
  const summaryRows = Object.entries(data).map(([ruleId, pages]) => {
    const pArr    = Object.values(pages);
    const impact  = pArr[0].impact;
    const totalEl = pArr.reduce((s, p) => s + p.count, 0);
    return `<tr>
      <td style="padding:9px 14px;border-bottom:1px solid #e2e8f0;
        font-family:monospace;font-size:12px;font-weight:700;color:#6366f1">${ruleId}</td>
      <td style="padding:9px 14px;border-bottom:1px solid #e2e8f0">${badge(impact)}</td>
      <td style="padding:9px 14px;border-bottom:1px solid #e2e8f0;text-align:center">${pill(Object.keys(pages).length)}</td>
      <td style="padding:9px 14px;border-bottom:1px solid #e2e8f0;text-align:center">${pill(totalEl)}</td>
    </tr>`;
  }).join("");

  return `
<div style="padding:14mm 14mm 10mm;page-break-after:always">

  <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;
    padding-bottom:10px;border-bottom:2px solid #e2e8f0">
    <div style="width:28px;height:28px;border-radius:8px;background:#6366f1;color:white;
      display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700">1</div>
    <div style="font-size:18px;font-weight:700">Executive Summary</div>
  </div>

  <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;
    padding:12px 16px;margin-bottom:20px;font-size:12px;color:#1e40af;line-height:1.6">
    <strong>Audit scope:</strong> This report was generated from
    <strong>${files.length}</strong> input file(s):
    ${files.map(f => `<code>${path.basename(f)}</code>`).join(", ")}.
    All violations were identified using axe-core automated rules against WCAG 2.1 AA standards.
    Duplicate entries across files were merged and deduplicated by page name and target element.
  </div>

  <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-bottom:24px">
    <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;
      padding:16px;display:flex;align-items:center;gap:14px">
      <div style="width:44px;height:44px;border-radius:10px;background:#ea580c;
        display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0">🟠</div>
      <div>
        <div style="font-size:28px;font-weight:800;color:#c2410c">${totalPages}</div>
        <div style="font-size:11px;font-weight:500;color:#9a3412;text-transform:uppercase;
          letter-spacing:0.04em">Pages Affected · ${totalElements} elements</div>
      </div>
    </div>
    <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;
      padding:16px;display:flex;align-items:center;gap:14px">
      <div style="width:44px;height:44px;border-radius:10px;background:#6366f1;
        display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0">📋</div>
      <div>
        <div style="font-size:28px;font-weight:800;color:#4338ca">${totalRules}</div>
        <div style="font-size:11px;font-weight:500;color:#3730a3;text-transform:uppercase;
          letter-spacing:0.04em">Unique Violation Rule${totalRules !== 1 ? "s" : ""}</div>
      </div>
    </div>
  </div>

  <div style="font-size:14px;font-weight:700;margin-bottom:10px;color:#0f172a">Violations Overview</div>
  <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden">
    <thead><tr style="background:#f8fafc">
      <th style="padding:9px 14px;text-align:left;font-size:10px;font-weight:600;
        text-transform:uppercase;letter-spacing:0.06em;color:#64748b;border-bottom:2px solid #e2e8f0">Rule ID</th>
      <th style="padding:9px 14px;text-align:left;font-size:10px;font-weight:600;
        text-transform:uppercase;letter-spacing:0.06em;color:#64748b;border-bottom:2px solid #e2e8f0">Severity</th>
      <th style="padding:9px 14px;text-align:center;font-size:10px;font-weight:600;
        text-transform:uppercase;letter-spacing:0.06em;color:#64748b;border-bottom:2px solid #e2e8f0">Pages</th>
      <th style="padding:9px 14px;text-align:center;font-size:10px;font-weight:600;
        text-transform:uppercase;letter-spacing:0.06em;color:#64748b;border-bottom:2px solid #e2e8f0">Elements</th>
    </tr></thead>
    <tbody>${summaryRows}</tbody>
  </table>

  <div style="display:flex;justify-content:space-between;padding-top:10px;
    border-top:1px solid #e2e8f0;font-size:10px;color:#94a3b8;margin-top:16px">
    <span>Accessibility Audit Report</span>
    <span>${date}</span>
  </div>
</div>`;
}

function renderDetails() {
  return Object.entries(data).map(([ruleId, pages]) => {
    const pArr    = Object.values(pages);
    const impact  = pArr[0].impact;
    const desc    = pArr[0].description;
    const totalEl = pArr.reduce((s, p) => s + p.count, 0);

    const pageRows = pArr.map((pg, i) => {
      const chips = pg.target.map(t => chip(t)).join("");
      return `
      <tr style="background:${i % 2 === 0 ? "white" : "#fafafa"}">
        <td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;vertical-align:top">
          <div style="font-size:12px;font-weight:600;color:#0f172a;margin-bottom:2px">${pg.pageName}</div>
          <a href="${pg.pageUrl}" style="font-size:10px;color:#6366f1;text-decoration:none;
            display:block;margin-bottom:4px;word-break:break-all">${pg.pageUrl}</a>
          <div>${chips}</div>
        </td>
        <td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;vertical-align:top;
          text-align:center;white-space:nowrap">${pill(pg.count)}</td>
      </tr>`;
    }).join("");

    return `
<div style="page-break-before:always;padding:14mm 14mm 10mm">

  <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;
    padding-bottom:10px;border-bottom:2px solid #e2e8f0">
    <div style="width:28px;height:28px;border-radius:8px;background:#6366f1;color:white;
      display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700">V</div>
    <div style="font-size:18px;font-weight:700">Violation Detail</div>
  </div>

  <div style="border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;margin-bottom:16px">
    <div style="padding:14px 16px;background:#fafafa;border-bottom:1px solid #e2e8f0;
      display:flex;justify-content:space-between;align-items:flex-start;gap:12px">
      <div>
        <div style="font-family:monospace;font-size:14px;font-weight:700;color:#6366f1;
          margin-bottom:4px">${ruleId}</div>
        <div style="font-size:12px;color:#64748b;line-height:1.5;max-width:480px">${desc}</div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex-shrink:0">
        ${badge(impact)}
        <span style="background:#f1f5f9;border:1px solid #e2e8f0;border-radius:20px;
          padding:2px 10px;font-size:11px;font-weight:600;color:#64748b;white-space:nowrap">
          ${Object.keys(pages).length} pages · ${totalEl} elements
        </span>
      </div>
    </div>
    <table style="width:100%;border-collapse:collapse">
      <thead><tr style="background:#f8fafc">
        <th style="padding:8px 16px;text-align:left;font-size:10px;font-weight:600;
          text-transform:uppercase;letter-spacing:0.06em;color:#64748b;
          border-bottom:1px solid #e2e8f0">Page / URL / Targets</th>
        <th style="padding:8px 16px;text-align:center;font-size:10px;font-weight:600;
          text-transform:uppercase;letter-spacing:0.06em;color:#64748b;
          border-bottom:1px solid #e2e8f0;white-space:nowrap">Elements</th>
      </tr></thead>
      <tbody>${pageRows}</tbody>
    </table>
  </div>

  <div style="display:flex;justify-content:space-between;padding-top:10px;
    border-top:1px solid #e2e8f0;font-size:10px;color:#94a3b8">
    <span>Accessibility Audit Report</span>
    <span>${date}</span>
  </div>
</div>`;
  }).join("");
}

// ── 5. ASSEMBLE & OUTPUT ─────────────────────────────────────────────────────

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Accessibility Report — ${date}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
  * { margin:0; padding:0; box-sizing:border-box }
  body { font-family:'Inter',sans-serif; color:#0f172a; background:white; font-size:13px }
  @media print {
    body { -webkit-print-color-adjust:exact; print-color-adjust:exact }
    @page { margin:0; size:A4 }
  }
</style>
</head>
<body>

${renderCover()}
${renderSummary()}
${renderDetails()}

</body>
</html>`;

process.stdout.write(html);
