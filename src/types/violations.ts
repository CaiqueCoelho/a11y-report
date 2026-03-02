export type ImpactLevel = 'critical' | 'serious' | 'moderate' | 'minor';

export interface PageViolation {
  impact: ImpactLevel;
  pageName: string;
  pageUrl: string;
  description: string;
  count: number;
  target: string[][];
}

export interface ViolationsByType {
  [violationType: string]: {
    [pageName: string]: PageViolation;
  };
}

export interface ViolationSummary {
  violationType: string;
  description: string;
  impact: ImpactLevel;
  totalPages: number;
  totalElements: number;
  pages: PageViolation[];
}
