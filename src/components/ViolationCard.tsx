import { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, Code } from 'lucide-react';
import { ViolationSummary } from '../types/violations';
import { getImpactColor, getImpactBadgeColor } from '../utils/violationUtils';

interface ViolationCardProps {
  violation: ViolationSummary;
}

export function ViolationCard({ violation }: ViolationCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [expandedPages, setExpandedPages] = useState<Set<string>>(new Set());

  const togglePage = (pageName: string) => {
    const newExpanded = new Set(expandedPages);
    if (newExpanded.has(pageName)) {
      newExpanded.delete(pageName);
    } else {
      newExpanded.add(pageName);
    }
    setExpandedPages(newExpanded);
  };

  return (
    <div className={`rounded-lg border-2 overflow-hidden ${getImpactColor(violation.impact)}`}>
      <div
        className="p-6 cursor-pointer hover:bg-opacity-80 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${getImpactBadgeColor(violation.impact)}`}>
                {violation.impact}
              </span>
              <h3 className="text-xl font-bold text-gray-900">
                {violation.violationType.replace(/-/g, ' ')}
              </h3>
            </div>
            <p className="text-gray-700 mb-3">{violation.description}</p>
            <div className="flex gap-6 text-sm">
              <span className="font-medium text-gray-900">
                {violation.totalPages} {violation.totalPages === 1 ? 'page' : 'pages'} affected
              </span>
              <span className="font-medium text-gray-900">
                {violation.totalElements} {violation.totalElements === 1 ? 'element' : 'elements'} impacted
              </span>
            </div>
          </div>
          <button className="text-gray-600 hover:text-gray-900 transition-colors">
            {isExpanded ? (
              <ChevronUp className="h-6 w-6" />
            ) : (
              <ChevronDown className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="bg-white border-t-2 p-6">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Affected Pages</h4>
          <div className="space-y-3">
            {violation.pages.map((page, idx) => (
              <div key={idx} className="border border-gray-200 rounded-lg overflow-hidden">
                <div
                  className="p-4 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => togglePage(page.pageName)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 mb-1">
                        {page.pageName}
                      </div>
                      <a
                        href={page.pageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ExternalLink className="h-3 w-3" />
                        {page.pageUrl}
                      </a>
                      <div className="text-sm text-gray-600 mt-2">
                        {page.count} {page.count === 1 ? 'element' : 'elements'} affected
                      </div>
                    </div>
                    <button
                      className="text-gray-500 hover:text-gray-700"
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePage(page.pageName);
                      }}
                    >
                      {expandedPages.has(page.pageName) ? (
                        <ChevronUp className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                {expandedPages.has(page.pageName) && (
                  <div className="p-4 bg-white border-t border-gray-200">
                    <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                      <Code className="h-4 w-4" />
                      DOM Selectors ({page.target.length})
                    </div>
                    <div className="space-y-2">
                      {page.target.map((selector, sIdx) => (
                        <div
                          key={sIdx}
                          className="bg-gray-900 text-gray-100 p-3 rounded font-mono text-xs overflow-x-auto"
                        >
                          {selector.join(' ')}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
