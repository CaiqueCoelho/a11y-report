/**
 * Template 3: Dark-theme standalone HTML report with upload UI and jsPDF export.
 * When data is preloaded from the app, the report screen is shown immediately.
 */

import type { ViolationsByType } from '../types/violations';

const TEMPLATE3_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Accessibility Report</title>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
<style>
  :root {
    --bg: #0f1117;
    --surface: #1a1d27;
    --surface2: #222536;
    --border: #2e3248;
    --text: #e8eaf0;
    --text-muted: #8b8fa8;
    --critical: #ff4d6d;
    --critical-bg: rgba(255,77,109,0.12);
    --serious: #ff8c42;
    --serious-bg: rgba(255,140,66,0.12);
    --moderate: #f7c948;
    --moderate-bg: rgba(247,201,72,0.12);
    --minor: #4dabf7;
    --minor-bg: rgba(77,171,247,0.12);
    --accent: #7c6af7;
    --accent2: #5e60ce;
    --success: #51cf66;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', system-ui, sans-serif; background: var(--bg); color: var(--text); min-height: 100vh; }

  #report-screen { display: block; padding: 2rem; max-width: 1100px; margin: 0 auto; }
  .report-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem; }
  .report-title h1 { font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px; }
  .report-title p { color: var(--text-muted); font-size: 0.875rem; margin-top: 0.25rem; }
  .report-actions { display: flex; gap: 0.75rem; flex-wrap: wrap; }
  .btn { padding: 0.6rem 1.2rem; border-radius: 10px; font-size: 0.875rem; font-weight: 600; cursor: pointer; border: none; transition: all 0.15s; }
  .btn-outline { background: transparent; border: 1px solid var(--border); color: var(--text); }
  .btn-outline:hover { border-color: var(--accent); color: var(--accent); }
  .btn-primary { background: linear-gradient(135deg, var(--accent), var(--accent2)); color: #fff; }
  .btn-primary:hover { opacity: 0.85; }

  .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
  .summary-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 1.25rem; }
  .summary-card .sc-label { font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.5rem; }
  .summary-card .sc-value { font-size: 2rem; font-weight: 800; line-height: 1; }
  .summary-card .sc-sub { font-size: 0.75rem; color: var(--text-muted); margin-top: 0.25rem; }
  .sc-total .sc-value { color: var(--accent); }
  .sc-critical .sc-value { color: var(--critical); }
  .sc-serious .sc-value { color: var(--serious); }
  .sc-moderate .sc-value { color: var(--moderate); }
  .sc-minor .sc-value { color: var(--minor); }

  .section-title { font-size: 1.1rem; font-weight: 700; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem; }
  .section-title::before { content: ''; display: inline-block; width: 4px; height: 1.1em; background: var(--accent); border-radius: 2px; }

  .exec-table { width: 100%; border-collapse: collapse; margin-bottom: 2rem; font-size: 0.875rem; }
  .exec-table th { text-align: left; padding: 0.75rem 1rem; background: var(--surface2); color: var(--text-muted); font-weight: 600; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; }
  .exec-table th:first-child { border-radius: 10px 0 0 10px; }
  .exec-table th:last-child { border-radius: 0 10px 10px 0; }
  .exec-table td { padding: 0.75rem 1rem; border-bottom: 1px solid var(--border); }
  .exec-table tr:last-child td { border-bottom: none; }

  .badge { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.25rem 0.65rem; border-radius: 20px; font-size: 0.75rem; font-weight: 700; text-transform: capitalize; }
  .badge-critical { background: var(--critical-bg); color: var(--critical); border: 1px solid rgba(255,77,109,0.3); }
  .badge-serious { background: var(--serious-bg); color: var(--serious); border: 1px solid rgba(255,140,66,0.3); }
  .badge-moderate { background: var(--moderate-bg); color: var(--moderate); border: 1px solid rgba(247,201,72,0.3); }
  .badge-minor { background: var(--minor-bg); color: var(--minor); border: 1px solid rgba(77,171,247,0.3); }
  .badge::before { content: '\\25CF'; font-size: 0.6rem; }

  .violation-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; margin-bottom: 1.5rem; overflow: hidden; }
  .vc-header { padding: 1.25rem 1.5rem; display: flex; align-items: flex-start; gap: 1rem; cursor: pointer; user-select: none; }
  .vc-header:hover { background: rgba(255,255,255,0.02); }
  .vc-icon { font-size: 1.5rem; flex-shrink: 0; margin-top: 0.1rem; }
  .vc-info { flex: 1; }
  .vc-title-row { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 0.4rem; }
  .vc-rule { font-size: 1rem; font-weight: 700; font-family: 'Courier New', monospace; color: var(--accent); }
  .vc-desc { font-size: 0.875rem; color: var(--text-muted); line-height: 1.5; }
  .vc-meta { display: flex; gap: 1rem; margin-top: 0.5rem; flex-wrap: wrap; }
  .vc-stat { font-size: 0.8rem; color: var(--text-muted); }
  .vc-stat strong { color: var(--text); }
  .vc-chevron { color: var(--text-muted); transition: transform 0.2s; font-size: 1.1rem; flex-shrink: 0; margin-top: 0.2rem; }
  .vc-chevron.open { transform: rotate(180deg); }
  .vc-body { border-top: 1px solid var(--border); }

  .page-row { padding: 1rem 1.5rem; border-bottom: 1px solid var(--border); display: grid; grid-template-columns: 1fr auto; gap: 1rem; align-items: start; }
  .page-row:last-child { border-bottom: none; }
  .page-name { font-weight: 600; font-size: 0.9rem; margin-bottom: 0.25rem; }
  .page-url { font-size: 0.8rem; color: var(--accent); text-decoration: none; }
  .page-url:hover { text-decoration: underline; }
  .page-right { display: flex; flex-direction: column; align-items: flex-end; gap: 0.5rem; }
  .page-count { font-size: 0.75rem; background: var(--surface2); border: 1px solid var(--border); border-radius: 20px; padding: 0.2rem 0.6rem; color: var(--text-muted); white-space: nowrap; }
  .targets-toggle { font-size: 0.75rem; color: var(--accent); cursor: pointer; background: none; border: none; padding: 0; }
  .targets-toggle:hover { text-decoration: underline; }
  .targets-list { margin-top: 0.5rem; display: none; }
  .targets-list.open { display: block; }
  .target-item { font-family: 'Courier New', monospace; font-size: 0.72rem; color: var(--text-muted); background: var(--bg); border: 1px solid var(--border); border-radius: 6px; padding: 0.3rem 0.6rem; margin-top: 0.3rem; word-break: break-all; }

  @media print {
    body { background: #fff; color: #111; }
    #report-screen { display: block !important; padding: 0; }
    .report-actions { display: none; }
    .violation-card { break-inside: avoid; border: 1px solid #ddd; }
    .vc-chevron { display: none; }
    .vc-body { display: block !important; }
    .targets-list { display: block !important; }
    .badge-critical { background: #ffe0e6; color: #c0003c; }
    .badge-serious { background: #fff0e6; color: #b85c00; }
    .badge-moderate { background: #fffae0; color: #7a6000; }
    .badge-minor { background: #e6f4ff; color: #004f99; }
  }

  .empty-state { text-align: center; padding: 3rem; color: var(--text-muted); }
  .progress-bar { height: 6px; background: var(--border); border-radius: 3px; margin-top: 0.5rem; overflow: hidden; }
  .progress-fill { height: 100%; border-radius: 3px; transition: width 0.3s; }
  .pf-critical { background: var(--critical); }
  .pf-serious { background: var(--serious); }
  .pf-moderate { background: var(--moderate); }
  .pf-minor { background: var(--minor); }

  .filter-bar { display: flex; gap: 0.5rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
  .filter-btn { padding: 0.4rem 0.9rem; border-radius: 20px; font-size: 0.8rem; font-weight: 600; cursor: pointer; border: 1px solid var(--border); background: transparent; color: var(--text-muted); transition: all 0.15s; }
  .filter-btn:hover { border-color: var(--accent); color: var(--text); }
  .filter-btn.active { background: var(--surface2); color: var(--text); border-color: var(--accent); }
</style>
</head>
<body>
__OPTIONAL_PAYLOAD_SCRIPT__

<div id="report-screen">
  <div class="report-header">
    <div class="report-title">
      <h1>♿ Accessibility Audit Report</h1>
      <p id="report-meta">Generated on —</p>
    </div>
    <div class="report-actions">
      <button class="btn btn-primary" onclick="exportPDF()">⬇ Export PDF</button>
    </div>
  </div>
  <div class="summary-grid" id="summary-grid"></div>
  <div class="section-title">Executive Summary</div>
  <table class="exec-table" id="exec-table">
    <thead><tr><th>Rule ID</th><th>Severity</th><th>Pages Affected</th><th>Total Elements</th><th>Description</th></tr></thead>
    <tbody id="exec-tbody"></tbody>
  </table>
  <div class="section-title">Violation Details</div>
  <div class="filter-bar" id="filter-bar">
    <button class="filter-btn active" data-filter="all" onclick="setFilter('all',this)">All</button>
    <button class="filter-btn" data-filter="critical" onclick="setFilter('critical',this)">🔴 Critical</button>
    <button class="filter-btn" data-filter="serious" onclick="setFilter('serious',this)">🟠 Serious</button>
    <button class="filter-btn" data-filter="moderate" onclick="setFilter('moderate',this)">🟡 Moderate</button>
    <button class="filter-btn" data-filter="minor" onclick="setFilter('minor',this)">🔵 Minor</button>
  </div>
  <div id="violations-container"></div>
</div>

<script>
let files = [];
let reportData = null;
let currentFilter = 'all';

function applyReportPayload(p) {
  if (!p) return;
  reportData = p.data != null ? p.data : null;
  files = (p.sourceFileNames || []).map(function(n) { return { name: n, size: 0 }; });
  renderReport();
}

window.addEventListener('message', function(e) {
  if (e.data && e.data.type === 'A11Y_REPORT_DATA') applyReportPayload(e.data.payload);
});

if (window.__PRELOADED_REPORT__) applyReportPayload(window.__PRELOADED_REPORT__);

function severityColor(impact) {
  return { critical:'critical', serious:'serious', moderate:'moderate', minor:'minor' }[impact] || 'minor';
}
function severityIcon(impact) {
  return { critical:'🔴', serious:'🟠', moderate:'🟡', minor:'🔵' }[impact] || '⚪';
}

function renderReport() {
  if (!reportData || typeof reportData !== 'object' || Object.keys(reportData).length === 0) {
    document.getElementById('report-meta').textContent = 'No report data';
    document.getElementById('summary-grid').innerHTML = '<div class="summary-card sc-total"><div class="sc-label">No data</div><div class="sc-value">—</div><div class="sc-sub">Upload JSON in the app header</div></div>';
    document.getElementById('exec-tbody').innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:2rem;">No violations data loaded.</td></tr>';
    document.getElementById('violations-container').innerHTML = '<div class="empty-state">No report data. Use the header to load the default or upload JSON files.</div>';
    return;
  }
  const now = new Date().toLocaleDateString('en-GB', { day:'numeric', month:'long', year:'numeric' });
  document.getElementById('report-meta').textContent = 'Generated on ' + now + ' · ' + files.length + ' file(s) merged';

  const counts = { critical:0, serious:0, moderate:0, minor:0 };
  let totalPages = 0, totalElements = 0;
  const ruleStats = [];

  Object.entries(reportData).forEach(([ruleId, pages]) => {
    let rulePages = 0, ruleElements = 0, ruleImpact = '';
    Object.values(pages).forEach(entry => {
      counts[entry.impact] = (counts[entry.impact]||0) + 1;
      rulePages++;
      ruleElements += entry.count;
      ruleImpact = entry.impact;
      totalPages++;
      totalElements += entry.count;
    });
    ruleStats.push({ ruleId, impact: ruleImpact, pages: rulePages, elements: ruleElements, desc: Object.values(pages)[0].description });
  });

  const totalViolations = Object.keys(reportData).length;
  document.getElementById('summary-grid').innerHTML = '<div class="summary-card sc-total"><div class="sc-label">Rule Violations</div><div class="sc-value">' + totalViolations + '</div><div class="sc-sub">Unique violation types</div></div><div class="summary-card sc-total"><div class="sc-label">Pages Affected</div><div class="sc-value">' + totalPages + '</div><div class="sc-sub">Page instances</div></div><div class="summary-card sc-total"><div class="sc-label">Elements Affected</div><div class="sc-value">' + totalElements + '</div><div class="sc-sub">Unique DOM targets</div></div><div class="summary-card sc-critical"><div class="sc-label">Critical</div><div class="sc-value">' + (counts.critical||0) + '</div><div class="sc-sub">Must fix immediately</div></div><div class="summary-card sc-serious"><div class="sc-label">Serious</div><div class="sc-value">' + (counts.serious||0) + '</div><div class="sc-sub">High priority</div></div><div class="summary-card sc-moderate"><div class="sc-label">Moderate</div><div class="sc-value">' + (counts.moderate||0) + '</div><div class="sc-sub">Should address</div></div><div class="summary-card sc-minor"><div class="sc-label">Minor</div><div class="sc-value">' + (counts.minor||0) + '</div><div class="sc-sub">Nice to fix</div></div>';

  const maxEls = Math.max.apply(null, ruleStats.map(r => r.elements)) || 1;
  const impactOrder = { critical:0, serious:1, moderate:2, minor:3 };
  ruleStats.sort((a,b) => (impactOrder[a.impact]||9) - (impactOrder[b.impact]||9));
  document.getElementById('exec-tbody').innerHTML = ruleStats.map(r => '<tr><td><code style="color:var(--accent);font-size:0.85rem">' + r.ruleId.split('<').join('&lt;') + '</code></td><td><span class="badge badge-' + severityColor(r.impact) + '">' + r.impact + '</span></td><td>' + r.pages + '</td><td>' + r.elements + '<div class="progress-bar"><div class="progress-fill pf-' + severityColor(r.impact) + '" style="width:' + ((r.elements/maxEls*100)|0) + '%"></div></div></td><td style="color:var(--text-muted);font-size:0.8rem;max-width:300px">' + (r.desc||'').split('<').join('&lt;').split('>').join('&gt;').split('"').join('&quot;') + '</td></tr>').join('');

  renderViolationCards();
}

function renderViolationCards() {
  const container = document.getElementById('violations-container');
  const impactOrder = { critical:0, serious:1, moderate:2, minor:3 };
  const entries = Object.entries(reportData).sort((a,b) => {
    const ia = Object.values(a[1])[0].impact;
    const ib = Object.values(b[1])[0].impact;
    return (impactOrder[ia]||9) - (impactOrder[ib]||9);
  });

  container.innerHTML = entries.map(([ruleId, pages]) => {
    const firstPage = Object.values(pages)[0];
    const impact = firstPage.impact;
    const sev = severityColor(impact);
    const pageCount = Object.keys(pages).length;
    const totalEls = Object.values(pages).reduce((s,p) => s + p.count, 0);
    const show = currentFilter === 'all' || currentFilter === sev;

    const pagesHtml = Object.entries(pages).map(([pn, entry]) => {
      const tid = ('t_' + ruleId + '_' + pn).replace(/[^a-z0-9_]/gi,'_');
      const targetsHtml = (entry.target || []).map(tArr => Array.isArray(tArr) ? '<div class="target-item">' + tArr.join(' + ').split('<').join('&lt;') + '</div>' : '<div class="target-item">' + String(tArr).split('<').join('&lt;') + '</div>').join('');
      return '<div class="page-row"><div><div class="page-name">' + (entry.pageName||pn).split('<').join('&lt;') + '</div><a class="page-url" href="' + (entry.pageUrl||'#').split('"').join('&quot;') + '" target="_blank" rel="noopener">' + (entry.pageUrl||'').split('<').join('&lt;') + '</a><div class="targets-list" id="' + tid + '">' + targetsHtml + '</div></div><div class="page-right"><span class="page-count">' + entry.count + ' element' + (entry.count!==1?'s':'') + '</span><button class="targets-toggle" onclick="toggleTargets(&apos;" + tid + "&apos;,this)">' + entry.count + ' target' + (entry.count!==1?'s':'') + ' \u25be</button></div></div>';
    }).join('');

    return '<div class="violation-card" data-impact="' + sev + '" style="' + (show?'':'display:none') + '"><div class="vc-header" onclick="toggleCard(this)"><div class="vc-icon">' + severityIcon(impact) + '</div><div class="vc-info"><div class="vc-title-row"><span class="vc-rule">' + ruleId.split('<').join('&lt;') + '</span><span class="badge badge-' + sev + '">' + impact + '</span></div><div class="vc-desc">' + (firstPage.description||'').split('<').join('&lt;').split('>').join('&gt;') + '</div><div class="vc-meta"><span class="vc-stat"><strong>' + pageCount + '</strong> page' + (pageCount!==1?'s':'') + '</span><span class="vc-stat"><strong>' + totalEls + '</strong> element' + (totalEls!==1?'s':'') + '</span></div></div><div class="vc-chevron">\u25be</div></div><div class="vc-body" style="display:none">' + pagesHtml + '</div></div>';
  }).join('') || '<div class="empty-state">No violations found for this filter.</div>';
}

function toggleCard(header) {
  const body = header.nextElementSibling;
  const chev = header.querySelector('.vc-chevron');
  const open = body.style.display !== 'none';
  body.style.display = open ? 'none' : 'block';
  chev.classList.toggle('open', !open);
}

function toggleTargets(id, btn) {
  const el = document.getElementById(id);
  const open = el.classList.toggle('open');
  btn.textContent = btn.textContent.replace(open ? '▾' : '▴', open ? '▴' : '▾');
}

function setFilter(f, btn) {
  currentFilter = f;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.violation-card').forEach(card => {
    card.style.display = (f === 'all' || card.dataset.impact === f) ? '' : 'none';
  });
}

async function exportPDF() {
  const btn = document.querySelector('.btn-primary');
  btn.textContent = '⏳ Generating…';
  btn.disabled = true;
  try {
    document.querySelectorAll('.vc-body').forEach(b => b.style.display = 'block');
    document.querySelectorAll('.targets-list').forEach(t => t.classList.add('open'));
    const { jsPDF } = window.jspdf;
    const el = document.getElementById('report-screen');
    const canvas = await html2canvas(el, { scale: 1.5, useCORS: true, backgroundColor: '#0f1117' });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({ orientation: 'p', unit: 'px', format: 'a4' });
    const pdfW = pdf.internal.pageSize.getWidth();
    const pdfH = pdf.internal.pageSize.getHeight();
    const ratio = pdfW / canvas.width;
    const imgH = canvas.height * ratio;
    let y = 0;
    while (y < imgH) {
      if (y > 0) pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, -y, pdfW, imgH);
      y += pdfH;
    }
    pdf.save('a11y-report-' + new Date().toISOString().slice(0,10) + '.pdf');
  } finally {
    btn.textContent = '⬇ Export PDF';
    btn.disabled = false;
  }
}
</script>
</body>
</html>`;

const A11Y_REPORT_MESSAGE_TYPE = 'A11Y_REPORT_DATA';

/** Shell HTML for Template 3 iframe – no embedded data; parent sends data via postMessage. */
export function getTemplate3ShellForIframe(): string {
  return TEMPLATE3_HTML.replace('__OPTIONAL_PAYLOAD_SCRIPT__', '');
}

/** Generate Template 3 HTML with embedded data (for download). Uses base64 in a separate script to avoid srcdoc syntax errors. */
export function generateTemplate3Html(
  mergedData: ViolationsByType,
  sourceFileNames: string[] = []
): string {
  const payload = { data: mergedData, sourceFileNames };
  const base64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  const payloadScript = '<script>window.__PRELOADED_REPORT__=JSON.parse(decodeURIComponent(escape(atob("' + base64 + '"))));</script>';
  return TEMPLATE3_HTML.replace('__OPTIONAL_PAYLOAD_SCRIPT__', payloadScript);
}

/** Message type for parent→iframe report data (for use in App when posting). */
export { A11Y_REPORT_MESSAGE_TYPE };
