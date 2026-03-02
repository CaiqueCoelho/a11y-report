import { ViolationsByType, PageViolation, ViolationSummary, ImpactLevel } from '../types/violations';

export function mergeReports(reports: ViolationsByType[]): ViolationsByType {
  const merged: ViolationsByType = {};

  reports.forEach((report) => {
    Object.entries(report).forEach(([violationType, pages]) => {
      if (!merged[violationType]) {
        merged[violationType] = {};
      }

      Object.entries(pages).forEach(([pageName, pageData]) => {
        if (!merged[violationType][pageName]) {
          merged[violationType][pageName] = { ...pageData };
        } else {
          const existing = merged[violationType][pageName];
          const uniqueTargets = new Set([
            ...existing.target.map(t => JSON.stringify(t)),
            ...pageData.target.map(t => JSON.stringify(t))
          ]);

          merged[violationType][pageName] = {
            ...existing,
            count: uniqueTargets.size,
            target: Array.from(uniqueTargets).map(t => JSON.parse(t))
          };
        }
      });
    });
  });

  return merged;
}

export function processViolations(data: ViolationsByType): ViolationSummary[] {
  const summaries: ViolationSummary[] = [];

  Object.entries(data).forEach(([violationType, pages]) => {
    const pageArray = Object.values(pages);
    const totalElements = pageArray.reduce((sum, page) => sum + page.count, 0);
    const highestImpact = getHighestImpact(pageArray.map(p => p.impact));

    summaries.push({
      violationType,
      description: pageArray[0]?.description || '',
      impact: highestImpact,
      totalPages: pageArray.length,
      totalElements,
      pages: pageArray
    });
  });

  return summaries.sort((a, b) => {
    const impactOrder = { critical: 0, serious: 1, moderate: 2, minor: 3 };
    return impactOrder[a.impact] - impactOrder[b.impact];
  });
}

function getHighestImpact(impacts: ImpactLevel[]): ImpactLevel {
  const order: ImpactLevel[] = ['critical', 'serious', 'moderate', 'minor'];
  for (const level of order) {
    if (impacts.includes(level)) return level;
  }
  return 'minor';
}

export function getSeverityCounts(summaries: ViolationSummary[]) {
  const counts = {
    critical: 0,
    serious: 0,
    moderate: 0,
    minor: 0
  };

  summaries.forEach(summary => {
    counts[summary.impact]++;
  });

  return counts;
}

export function getImpactColor(impact: ImpactLevel): string {
  const colors = {
    critical: 'bg-red-100 text-red-800 border-red-300',
    serious: 'bg-orange-100 text-orange-800 border-orange-300',
    moderate: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    minor: 'bg-blue-100 text-blue-800 border-blue-300'
  };
  return colors[impact];
}

export function getImpactBadgeColor(impact: ImpactLevel): string {
  const colors = {
    critical: 'bg-red-500 text-white',
    serious: 'bg-orange-500 text-white',
    moderate: 'bg-yellow-500 text-white',
    minor: 'bg-blue-500 text-white'
  };
  return colors[impact];
}
