import { supabaseAdmin } from '@/lib/supabase/server';

export type StaffRole = 'operator' | 'manager';
export type StaffProfile = { user_id: string; role: StaffRole; district: string | null };

export async function getStaffProfile(request: Request): Promise<StaffProfile | null> {
  const authorization = request.headers.get('authorization');
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return null;

  const { data: authData, error: authError } = await supabaseAdmin.auth.getUser(token);
  if (authError || !authData.user) return null;

  const { data, error } = await supabaseAdmin
    .from('user_profiles')
    .select('user_id, role, district')
    .eq('user_id', authData.user.id)
    .maybeSingle();
  if (error || !data || (data.role !== 'operator' && data.role !== 'manager')) return null;
  return data as StaffProfile;
}

