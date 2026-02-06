
export enum ApplicationStatus {
  DISCOVERED = 'DISCOVERED',
  WANT_TO_APPLY = 'WANT_TO_APPLY',
  APPLIED = 'APPLIED',
  INTERVIEWING = 'INTERVIEWING',
  OFFERED = 'OFFERED',
  REJECTED = 'REJECTED'
}

export interface Opportunity {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  dateDiscovered: number;
  status: ApplicationStatus;
  source: string;
  salary?: string;
  deadline?: string;
}

export interface Notification {
  id: string;
  message: string;
  timestamp: number;
  read: boolean;
  type: 'info' | 'success' | 'warning';
}

export interface SearchResult {
  text: string;
  links: { title: string; uri: string }[];
}

export interface PortfolioAnalysis {
  topSkills: string[];
  suggestedRoles: string[];
  strengths: string[];
  improvementAreas: string[];
  summary: string;
}

export type ViewType = 'dashboard' | 'search' | 'applied' | 'wishlist' | 'portfolio';
