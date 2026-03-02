import { useState, useEffect, useRef, useCallback } from 'react';
import { FileText, Download, UploadCloud } from 'lucide-react';
import { FileUpload } from './components/FileUpload';
import { ExecutiveSummary } from './components/ExecutiveSummary';
import { ViolationCard } from './components/ViolationCard';
import { ViolationsByType, ViolationSummary } from './types/violations';
import { mergeReports, processViolations } from './utils/violationUtils';
import { generateTemplate2Html } from './utils/htmlReportTemplate2';
import {
  getTemplate3ShellForIframe,
  generateTemplate3Html,
  A11Y_REPORT_MESSAGE_TYPE,
} from './utils/htmlReportTemplate3';
import defaultReport from './data/a11y_violations_by_violation_b5193_2026-02-24.json';

const DEFAULT_REPORT_FILENAME = 'a11y_violations_by_violation_b5193_2026-02-24.json';

type TemplateId = '1' | '2' | '3';

function App() {
  const [summaries, setSummaries] = useState<ViolationSummary[]>([]);
  const [mergedData, setMergedData] = useState<ViolationsByType | null>(null);
  const [sourceFileNames, setSourceFileNames] = useState<string[]>([]);
  const [hasData, setHasData] = useState(false);
  const [reportDate, setReportDate] = useState<string>('');
  const [currentTemplate, setCurrentTemplate] = useState<TemplateId>('1');

  useEffect(() => {
    handleFilesLoaded([defaultReport as ViolationsByType], [DEFAULT_REPORT_FILENAME]);
  }, []);

  const handleFilesLoaded = (
    reports: ViolationsByType[],
    fileNames?: string[]
  ) => {
    const merged = mergeReports(reports);
    setMergedData(merged);
    setSourceFileNames(fileNames ?? []);
    const processed = processViolations(merged);
    setSummaries(processed);
    setHasData(true);
    setReportDate(
      new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    );
  };

  const handleExportOrDownload = () => {
    if (!mergedData) return;
    const dateStr = new Date().toISOString().slice(0, 10);
    if (currentTemplate === '1') {
      window.print();
    } else if (currentTemplate === '2') {
      downloadHtml(
        generateTemplate2Html(mergedData, sourceFileNames),
        `accessibility-report-${dateStr}.html`
      );
    } else {
      downloadHtml(
        generateTemplate3Html(mergedData, sourceFileNames),
        `a11y-report-template3-${dateStr}.html`
      );
    }
  };

  function downloadHtml(html: string, filename: string) {
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  const handleReset = () => {
    setSummaries([]);
    setMergedData(null);
    setSourceFileNames([]);
    setHasData(false);
  };

  const template3IframeRef = useRef<HTMLIFrameElement>(null);

  const sendTemplate3Data = useCallback(() => {
    if (currentTemplate !== '3' || !mergedData) return;
    const win = template3IframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      {
        type: A11Y_REPORT_MESSAGE_TYPE,
        payload: { data: mergedData, sourceFileNames },
      },
      '*'
    );
  }, [currentTemplate, mergedData, sourceFileNames]);

  useEffect(() => {
    sendTemplate3Data();
  }, [sendTemplate3Data]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="print:hidden">
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-slate-600 p-2 rounded-lg">
                  <FileText className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    Accessibility Report
                  </h1>
                  <p className="text-sm text-gray-600 mt-1">
                    WCAG 2 AA Compliance Analysis
                  </p>
                </div>
              </div>
              {hasData && (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={handleReset}
                    className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                  >
                    <UploadCloud className="h-4 w-4" />
                    Upload New Reports
                  </button>
                  <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 p-1">
                    {(['1', '2', '3'] as const).map((id) => (
                      <button
                        key={id}
                        onClick={() => setCurrentTemplate(id)}
                        className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                          currentTemplate === id
                            ? 'bg-white text-gray-900 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                        title={
                          id === '1'
                            ? 'Preview: React report (print to PDF)'
                            : id === '2'
                              ? 'Preview: Cover + summary + details'
                              : 'Preview: Dark theme with Export PDF'
                        }
                      >
                        Template {id}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={handleExportOrDownload}
                    className="inline-flex items-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-slate-600 hover:bg-slate-700 transition-colors"
                    title={
                      currentTemplate === '1'
                        ? 'Print / Save as PDF'
                        : 'Download this report as HTML'
                    }
                  >
                    <Download className="h-4 w-4" />
                    {currentTemplate === '1' ? 'Print / Save PDF' : 'Download report'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!hasData ? (
          <div className="max-w-3xl mx-auto">
            <FileUpload onFilesLoaded={handleFilesLoaded} />
          </div>
        ) : currentTemplate === '1' ? (
          <div className="space-y-8">
            <div className="print:block hidden mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Accessibility Audit Report
              </h1>
              <p className="text-gray-600">Generated on {reportDate}</p>
            </div>

            <ExecutiveSummary summaries={summaries} />

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Violation Details
                </h2>
                <p className="text-gray-600">
                  Click on any violation to see affected pages and technical details
                </p>
              </div>

              <div className="space-y-4">
                {summaries.map((summary, idx) => (
                  <ViolationCard key={idx} violation={summary} />
                ))}
              </div>
            </div>

            {summaries.length === 0 && (
              <div className="text-center py-12">
                <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-600">No violations found in the uploaded reports.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="min-h-[80vh] w-full rounded-lg border border-gray-200 bg-white overflow-hidden shadow-sm">
            <iframe
              ref={currentTemplate === '3' ? template3IframeRef : undefined}
              key={currentTemplate}
              title={`Report preview – Template ${currentTemplate}`}
              srcDoc={
                currentTemplate === '2' && mergedData
                  ? generateTemplate2Html(mergedData, sourceFileNames)
                  : currentTemplate === '3'
                    ? getTemplate3ShellForIframe()
                    : '<p>No data</p>'
              }
              className="h-[80vh] min-h-[600px] w-full border-0"
              sandbox="allow-scripts allow-same-origin"
              onLoad={currentTemplate === '3' ? sendTemplate3Data : undefined}
            />
          </div>
        )}
      </main>

      <footer className="print:hidden bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-600">
            Accessibility Report Generator • WCAG 2 AA Compliance
          </p>
        </div>
      </footer>

      <style>{`
        @media print {
          body {
            background: white;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:block {
            display: block !important;
          }
        }
      `}</style>
    </div>
  );
}

export default App;
