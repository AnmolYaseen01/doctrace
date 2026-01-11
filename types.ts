
export interface DocMetadata {
  title?: string;
  creator?: string;
  lastModifiedBy?: string;
  created?: string;
  modified?: string;
  revision?: string;
  application?: string;
  appVersion?: string;
  totalTime?: string;
  words?: number;
  characters?: number;
  pages?: number;
  template?: string;
  company?: string;
  manager?: string;
  fingerprint?: string;
  textSnippet?: string;
}

export interface AnalysisInsight {
  category: 'Metadata' | 'Behavior' | 'Integrity' | 'Authorship';
  status: 'info' | 'warning' | 'critical' | 'success';
  title: string;
  description: string;
  confidence: number;
}

export interface ActivityPoint {
  date: string;
  intensity: number;
}

export interface ForensicLogEntry {
  timestamp: string;
  event: string;
  source: string;
  type: 'verified' | 'inferred';
}

export interface DocAnalysisResult {
  metadata: DocMetadata;
  insights: AnalysisInsight[];
  timeline: ActivityPoint[];
  lifecycle: string;
  logs: ForensicLogEntry[];
}

export interface ComparisonResult {
  docA: DocAnalysisResult;
  docB: DocAnalysisResult;
  changeSummary: string;
  diffInsights: AnalysisInsight[];
}
