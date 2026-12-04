export type CaseCategory = 
  | 'water'
  | 'lighting'
  | 'roads'
  | 'waste'
  | 'infrastructure'
  | 'other';

export type CaseStatus = 
  | 'new'
  | 'in_progress'
  | 'resolved'
  | 'closed'
  | 'rejected';

export type CasePriority = 
  | 'low'
  | 'medium'
  | 'high'
  | 'critical';

export interface Case {
  id: string;
  title: string;
  description: string;
  category: CaseCategory;
  status: CaseStatus;
  priority: CasePriority;
  district: string;
  latitude: number;
  longitude: number;
  created_at: string;
  source: string;
  is_demo: boolean;
  similar_cases?: string[];
  cluster_id?: string;
}

export interface CaseCluster {
  id: string;
  case_ids: string[];
  category: CaseCategory;
  district: string;
  center_lat: number;
  center_lng: number;
  count: number;
  priority: CasePriority;
  created_at: string;
}

export interface AIAnalysisResult {
  summary: string;
  category: CaseCategory;
  keywords: string[];
  priority: CasePriority;
  similar_cases: string[];
  reasoning: string;
  confidence: number;
}

export interface AIChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AIChatRequest {
  messages: AIChatMessage[];
  context_cases: Case[];
}

export interface AIChatResponse {
  message: string;
  referenced_cases: string[];
}

export interface MapFilters {
  categories: CaseCategory[];
  statuses: CaseStatus[];
  priorities: CasePriority[];
  districts: string[];
  date_range: {
    from: string | null;
    to: string | null;
  };
}

export interface DashboardStats {
  total_cases: number;
  by_category: Record<CaseCategory, number>;
  by_status: Record<CaseStatus, number>;
  by_priority: Record<CasePriority, number>;
  by_district: Record<string, number>;
  recent_count: number;
}