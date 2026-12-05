'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

export default function StaffLoginPage() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    const data = new FormData(event.currentTarget);
    const { data: session, error: authError } = await supabase.auth.signInWithPassword({ email: String(data.get('email')), password: String(data.get('password')) });
    if (authError || !session.session) { setError('Не удалось войти. Проверьте логин и пароль.'); setBusy(false); return; }
    const response = await fetch('/api/staff/intake', { headers: { Authorization: `Bearer ${session.session.access_token}` } });
    if (!response.ok) { await supabase.auth.signOut(); setError('У этой учётной записи нет доступа к кабинету сотрудника.'); setBusy(false); return; }
    const profile = await response.json();
    window.location.assign(profile.role === 'manager' ? '/staff/tasboget' : '/staff/operator');
  }

  return <main className="mx-auto min-h-screen max-w-lg px-5 py-10"><Link href="/" className="text-sm text-primary underline">← На главную</Link><h1 className="mt-10 text-3xl font-semibold">Вход для сотрудников</h1><p className="mt-2 text-muted-foreground">Учётные записи выдаёт администратор проекта.</p><form onSubmit={signIn} className="mt-6 space-y-4 border border-border bg-white p-6"><label className="block text-sm">Рабочая почта<input className="mt-1 w-full border border-border px-3 py-2" name="email" type="email" autoComplete="username" required /></label><label className="block text-sm">Пароль<input className="mt-1 w-full border border-border px-3 py-2" name="password" type="password" autoComplete="current-password" required /></label><button disabled={busy} className="bg-primary px-5 py-3 font-semibold text-white disabled:opacity-60">{busy ? 'Входим…' : 'Войти'}</button>{error && <p role="alert" className="text-sm text-red-700">{error}</p>}</form></main>;
}

