import { NextRequest, NextResponse } from 'next/server';
import { analyzeCaseWithAI } from '@/lib/ai';
import { demoCases } from '@/data/cases';
import { supabaseAdmin } from '@/lib/supabase/server';
import type { Case } from '@/types/case';

async function getCaseById(caseId: string): Promise<Case | null> {
  try {
    const { data, error } = await supabaseAdmin
      .from('cases')
      .select('*')
      .eq('external_id', caseId)
      .single();

    if (error || !data) return null;

    return {
      id: data.external_id,
      title: data.title,
      description: data.description,
      category: data.category,
      status: data.status,
      priority: data.priority,
      district: data.district,
      latitude: data.latitude,
      longitude: data.longitude,
      created_at: data.created_at,
      source: data.source,
      is_demo: data.is_demo,
      similar_cases: data.similar_case_ids,
      cluster_id: data.cluster_id,
    };
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { caseId } = body;

    if (!caseId) {
      return NextResponse.json({ error: 'caseId is required' }, { status: 400 });
    }

    const caseData = await getCaseById(caseId) ?? demoCases.find(c => c.id === caseId);
    
    if (!caseData) {
      return NextResponse.json({ error: 'Case not found' }, { status: 404 });
    }

    const analysis = await analyzeCaseWithAI(caseData);
    return NextResponse.json(analysis);
  } catch (error) {
    console.error('AI analysis error:', error);
    const message = error instanceof Error ? error.message : 'Не удалось выполнить анализ. Попробуйте ещё раз.';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
