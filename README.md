# accessibility-report

Upload a11y violation JSON files, merge them, and generate reports.

## Report templates

- **Template 1 (PDF)** — In-app report; use “Template 1 (PDF)” to print / Save as PDF from the browser.
- **Template 2 (HTML)** — Cover page, executive summary, and violation details in a single HTML file. Use “Template 2 (HTML)” to download, or generate from the CLI (see below).
- **Template 3 (HTML)** — Dark-theme standalone HTML with summary grid, executive table, filter by severity, expandable violation cards, and “Export PDF” via jsPDF + html2canvas. Download from the app; opens with report preloaded.

## CLI: Template 2 only

To generate the Template 2 HTML report from the command line (e.g. for CI):

```bash
node scripts/a11y-report-generator.js report1.json report2.json ... > report.html
# or
node scripts/a11y-report-generator.js *.json > report.html
```

Open `report.html` in Chrome/Edge → Print → Save as PDF (enable Background Graphics, set Margins to None).
