import { AlertCircle, AlertTriangle, Info, XCircle } from 'lucide-react';
import { ViolationSummary } from '../types/violations';
import { getSeverityCounts, getImpactBadgeColor } from '../utils/violationUtils';

interface ExecutiveSummaryProps {
  summaries: ViolationSummary[];
}

export function ExecutiveSummary({ summaries }: ExecutiveSummaryProps) {
  const counts = getSeverityCounts(summaries);
  const totalIssues = summaries.reduce((sum, s) => sum + s.totalElements, 0);
  const totalPages = new Set(summaries.flatMap(s => s.pages.map(p => p.pageUrl))).size;

  const severityItems = [
    { level: 'critical', count: counts.critical, icon: XCircle, color: 'text-red-600' },
    { level: 'serious', count: counts.serious, icon: AlertCircle, color: 'text-orange-600' },
    { level: 'moderate', count: counts.moderate, icon: AlertTriangle, color: 'text-yellow-600' },
    { level: 'minor', count: counts.minor, icon: Info, color: 'text-blue-600' }
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Executive Summary</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
          <div className="text-sm font-medium text-gray-600 mb-1">Total Issues</div>
          <div className="text-3xl font-bold text-gray-900">{totalIssues}</div>
        </div>
        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
          <div className="text-sm font-medium text-gray-600 mb-1">Affected Pages</div>
          <div className="text-3xl font-bold text-gray-900">{totalPages}</div>
        </div>
        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
          <div className="text-sm font-medium text-gray-600 mb-1">Violation Types</div>
          <div className="text-3xl font-bold text-gray-900">{summaries.length}</div>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
          Issues by Severity
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {severityItems.map(({ level, count, icon: Icon, color }) => (
            <div
              key={level}
              className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200"
            >
              <Icon className={`h-6 w-6 ${color}`} />
              <div>
                <div className="text-2xl font-bold text-gray-900">{count}</div>
                <div className="text-sm text-gray-600 capitalize">{level}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
