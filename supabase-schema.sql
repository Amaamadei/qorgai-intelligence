-- QORGAI Intelligence - Supabase Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Cases table
CREATE TABLE cases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    external_id TEXT UNIQUE, -- e.g., CASE-00001
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('water', 'lighting', 'roads', 'waste', 'infrastructure', 'other')),
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'resolved', 'closed', 'rejected')),
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    district TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    source TEXT NOT NULL,
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    similar_case_ids UUID[] DEFAULT '{}',
    cluster_id UUID,
    ai_summary TEXT,
    ai_category TEXT,
    ai_keywords TEXT[],
    ai_priority TEXT,
    ai_reasoning TEXT,
    ai_confidence DOUBLE PRECISION,
    ai_analyzed_at TIMESTAMPTZ
);

-- Indexes for common queries
CREATE INDEX idx_cases_category ON cases(category);
CREATE INDEX idx_cases_status ON cases(status);
CREATE INDEX idx_cases_priority ON cases(priority);
CREATE INDEX idx_cases_district ON cases(district);
CREATE INDEX idx_cases_created_at ON cases(created_at DESC);
CREATE INDEX idx_cases_location ON cases USING GIST (
    ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
);
CREATE INDEX idx_cases_is_demo ON cases(is_demo);

-- Clusters table
CREATE TABLE clusters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    case_ids UUID[] NOT NULL,
    category TEXT NOT NULL,
    district TEXT NOT NULL,
    center_lat DOUBLE PRECISION NOT NULL,
    center_lng DOUBLE PRECISION NOT NULL,
    count INTEGER NOT NULL,
    priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT clusters_category_district_key UNIQUE (category, district)
);

CREATE INDEX idx_clusters_category ON clusters(category);
CREATE INDEX idx_clusters_district ON clusters(district);

-- AI Analysis cache table
CREATE TABLE ai_analysis_cache (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    case_id UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
    prompt_hash TEXT NOT NULL,
    response JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_ai_cache_case ON ai_analysis_cache(case_id);
CREATE INDEX idx_ai_cache_prompt ON ai_analysis_cache(prompt_hash);

-- Updated at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_cases_updated_at BEFORE UPDATE ON cases
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clusters_updated_at BEFORE UPDATE ON clusters
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security
ALTER TABLE cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE clusters ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_analysis_cache ENABLE ROW LEVEL SECURITY;

-- Policies (adjust for your auth requirements)
CREATE POLICY "Enable read access for all users" ON cases FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON clusters FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON ai_analysis_cache FOR SELECT USING (true);

-- Service role can do everything
CREATE POLICY "Service role full access" ON cases FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full access" ON clusters FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full access" ON ai_analysis_cache FOR ALL USING (auth.role() = 'service_role');
