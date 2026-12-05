import { NextResponse } from 'next/server';
import { getStaffProfile } from '@/lib/staff-auth';
import { supabaseAdmin } from '@/lib/supabase/server';

const sharedColumns = 'id,reference,title,description,category,district,address,phone_verified,status,operator_note,created_at,updated_at';

export async function GET(request: Request) {
  const profile = await getStaffProfile(request);
  if (!profile) return NextResponse.json({ error: 'Требуется вход сотрудника.' }, { status: 401 });
  const columns = profile.role === 'operator' ? `${sharedColumns},phone` : sharedColumns;
  let query = supabaseAdmin.from('intake_requests').select(columns).order('created_at', { ascending: false }).limit(300);
  if (profile.role === 'manager') query = query.eq('district', 'Посёлок Тасбогет');
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: 'Не удалось загрузить обращения.' }, { status: 503 });
  return NextResponse.json({ role: profile.role, district: profile.district, requests: data });
}

export async function PATCH(request: Request) {
  const profile = await getStaffProfile(request);
  if (!profile) return NextResponse.json({ error: 'Требуется вход сотрудника.' }, { status: 401 });
  if (profile.role !== 'operator') return NextResponse.json({ error: 'Руководитель может только просматривать обращения.' }, { status: 403 });
  try {
    const body = await request.json();
    const id = typeof body.id === 'string' ? body.id : '';
    const status = body.status;
    if (!id || !['accepted', 'rejected', 'resolved'].includes(status)) {
      return NextResponse.json({ error: 'Некорректное действие.' }, { status: 400 });
    }
    const { data, error } = await supabaseAdmin.from('intake_requests').update({
      status,
      accepted_by: status === 'accepted' ? profile.user_id : null,
    }).eq('id', id).select('id,status').maybeSingle();
    if (error || !data) return NextResponse.json({ error: 'Не удалось обновить обращение.' }, { status: 503 });
    return NextResponse.json({ ok: true, request: data });
  } catch {
    return NextResponse.json({ error: 'Некорректный запрос.' }, { status: 400 });
  }
}

