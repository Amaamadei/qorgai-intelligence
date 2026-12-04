import { NextRequest, NextResponse } from 'next/server';
import { chatWithAIAnalyst } from '@/lib/ai';
import { demoCases } from '@/data/cases';
import { supabaseAdmin } from '@/lib/supabase/server';
import type { Case } from '@/types/case';

async function getCasesByIds(caseIds: string[]): Promise<Case[]> {
  try {
    const { data, error } = await supabaseAdmin
      .from('cases')
      .select('*')
      .in('external_id', caseIds);

    if (error || !data) return [];

    return data.map(d => ({
      id: d.external_id,
      title: d.title,
      description: d.description,
      category: d.category,
      status: d.status,
      priority: d.priority,
      district: d.district,
      latitude: d.latitude,
      longitude: d.longitude,
      created_at: d.created_at,
      source: d.source,
      is_demo: d.is_demo,
      similar_cases: d.similar_case_ids,
      cluster_id: d.cluster_id,
    }));
  } catch {
    return [];
  }
}

async function getRecentCases(limit = 20): Promise<Case[]> {
  try {
    const { data, error } = await supabaseAdmin
      .from('cases')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !data) return [];

    return data.map(d => ({
      id: d.external_id,
      title: d.title,
      description: d.description,
      category: d.category,
      status: d.status,
      priority: d.priority,
      district: d.district,
      latitude: d.latitude,
      longitude: d.longitude,
      created_at: d.created_at,
      source: d.source,
      is_demo: d.is_demo,
      similar_cases: d.similar_case_ids,
      cluster_id: d.cluster_id,
    }));
  } catch {
    return [];
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { messages, caseIds } = body;

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'messages array is required' }, { status: 400 });
    }

    let contextCases: Case[] = [];
    if (caseIds && Array.isArray(caseIds)) {
      contextCases = await getCasesByIds(caseIds);
      if (contextCases.length === 0) {
        contextCases = demoCases.filter(c => caseIds.includes(c.id));
      }
    } else {
      contextCases = await getRecentCases(20);
      if (contextCases.length === 0) {
        contextCases = demoCases.slice(0, 20);
      }
    }

    const response = await chatWithAIAnalyst({
      messages,
      context_cases: contextCases,
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error('AI chat error:', error);
    const message = error instanceof Error ? error.message : 'Не удалось связаться с ИИ. Попробуйте ещё раз.';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
