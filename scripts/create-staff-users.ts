import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config({ path: '.env.local' });
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local');

const admin = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
const accounts = [
  { role: 'operator', email: process.env.OPERATOR_EMAIL, password: process.env.OPERATOR_PASSWORD, district: null },
  { role: 'manager', email: process.env.TASBOGET_MANAGER_EMAIL, password: process.env.TASBOGET_MANAGER_PASSWORD, district: 'Посёлок Тасбогет' },
] as const;

async function main() {
  for (const account of accounts) {
    if (!account.email || !account.password || account.password.length < 12) {
      throw new Error(`Set ${account.role === 'operator' ? 'OPERATOR_EMAIL and OPERATOR_PASSWORD' : 'TASBOGET_MANAGER_EMAIL and TASBOGET_MANAGER_PASSWORD'}; password must contain at least 12 characters.`);
    }
    const { data: existing, error: listError } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (listError) throw listError;
    let user = existing.users.find(item => item.email?.toLowerCase() === account.email!.toLowerCase());
    if (user) {
      const { data, error } = await admin.auth.admin.updateUserById(user.id, { password: account.password, email_confirm: true });
      if (error) throw error;
      user = data.user;
    } else {
      const { data, error } = await admin.auth.admin.createUser({ email: account.email, password: account.password, email_confirm: true });
      if (error) throw error;
      user = data.user;
    }
    const { error } = await admin.from('user_profiles').upsert({ user_id: user.id, role: account.role, district: account.district }, { onConflict: 'user_id' });
    if (error) throw error;
    console.log(`Configured ${account.role} account: ${account.email}`);
  }
  console.log('Staff accounts ready.');
}

main().catch(error => {
  console.error('Staff account provisioning failed:', error instanceof Error ? error.message : 'unknown error');
  process.exitCode = 1;
});

