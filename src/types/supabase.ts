export interface CaseRow {
  id: string;
  external_id: string | null;
  title: string;
  description: string;
  category: 'water' | 'lighting' | 'roads' | 'waste' | 'infrastructure' | 'other';
  status: 'new' | 'in_progress' | 'resolved' | 'closed' | 'rejected';
  priority: 'low' | 'medium' | 'high' | 'critical';
  district: string;
  latitude: number;
  longitude: number;
  created_at: string;
  updated_at: string;
  source: string;
  is_demo: boolean;
  similar_case_ids: string[];
  cluster_id: string | null;
  ai_summary: string | null;
  ai_category: string | null;
  ai_keywords: string[] | null;
  ai_priority: string | null;
  ai_reasoning: string | null;
  ai_confidence: number | null;
  ai_analyzed_at: string | null;
}

export interface ClusterRow {
  id: string;
  case_ids: string[];
  category: 'water' | 'lighting' | 'roads' | 'waste' | 'infrastructure' | 'other';
  district: string;
  center_lat: number;
  center_lng: number;
  count: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  created_at: string;
  updated_at: string;
}

export interface AIAnalysisCacheRow {
  id: string;
  case_id: string;
  prompt_hash: string;
  response: Record<string, unknown>;
  created_at: string;
  expires_at: string;
}

export type Database = {
  public: {
    Tables: {
      cases: {
        Row: CaseRow;
        Insert: Omit<CaseRow, 'id' | 'created_at' | 'updated_at'> & { id?: string };
        Update: Partial<Omit<CaseRow, 'id' | 'created_at' | 'updated_at'>>;
      };
      clusters: {
        Row: ClusterRow;
        Insert: Omit<ClusterRow, 'id' | 'created_at' | 'updated_at'> & { id?: string };
        Update: Partial<Omit<ClusterRow, 'id' | 'created_at' | 'updated_at'>>;
      };
      ai_analysis_cache: {
        Row: AIAnalysisCacheRow;
        Insert: Omit<AIAnalysisCacheRow, 'id' | 'created_at'> & { id?: string };
        Update: Partial<Omit<AIAnalysisCacheRow, 'id' | 'created_at'>>;
      };
    };
  };
};