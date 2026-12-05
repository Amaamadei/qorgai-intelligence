'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';

type Intake = { id: string; reference: string; title: string; description: string; category: string; district: string; address: string; phone?: string; phone_verified: boolean; status: string; operator_note: string | null; created_at: string };

export function StaffDashboard({ mode }: { mode: 'operator' | 'manager' }) {
  const [rows, setRows] = useState<Intake[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const manager = mode === 'manager';

  const load = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) { window.location.assign('/staff/login'); return; }
    const response = await fetch('/api/staff/intake', { headers: { Authorization: `Bearer ${data.session.access_token}` } });
    const result = await response.json();
    if (!response.ok || result.role !== mode) { await supabase.auth.signOut(); window.location.assign('/staff/login'); return; }
    setRows(result.requests || []); setLoading(false);
  }, [mode]);

  useEffect(() => { load().catch(() => { setError('Не удалось загрузить обращения.'); setLoading(false); }); }, [load]);

  async function act(id: string, status: 'accepted' | 'rejected' | 'resolved') {
    setBusyId(id); setError('');
    const { data } = await supabase.auth.getSession();
    const response = await fetch('/api/staff/intake', { method: 'PATCH', headers: { Authorization: `Bearer ${data.session?.access_token || ''}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) });
    const result = await response.json();
    if (!response.ok) setError(result.error || 'Не удалось изменить статус.');
    else await load();
    setBusyId('');
  }

  async function signOut() { await supabase.auth.signOut(); window.location.assign('/staff/login'); }

  return <main className="mx-auto min-h-screen max-w-5xl px-5 py-8 md:px-8"><div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5"><div><Link href="/" className="text-xs text-primary underline">QORGAI · Кызылорда</Link><h1 className="mt-2 text-2xl font-semibold">{manager ? 'Руководитель · Тасбогет' : 'Кабинет оператора'}</h1><p className="mt-1 text-sm text-muted-foreground">{manager ? 'Только обращения посёлка Тасбогет · просмотр без обработки' : 'Входящие обращения жителей · работа со статусами'}</p></div><button onClick={signOut} className="border border-border bg-white px-3 py-2 text-sm">Выйти</button></div>
    {error && <p role="alert" className="mt-4 border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {!manager && <p className="mt-5 border border-border bg-white px-4 py-3 text-sm">Тестовые обращения помечены «ТЕСТОВОЕ». Кнопки меняют статус в базе: принято, отклонено или решено.</p>}
    {loading ? <p className="py-10 text-muted-foreground">Загружаем обращения…</p> : rows.length === 0 ? <p className="mt-6 border border-border bg-white p-6">Обращений в этом районе пока нет.</p> : <section className="mt-6 space-y-3">{rows.map(row => <article key={row.id} className="border border-border bg-white p-5"><div className="flex flex-wrap justify-between gap-2"><p className="font-mono text-xs text-muted-foreground">{row.reference} · {new Date(row.created_at).toLocaleString('ru-RU')}</p><span className="text-xs font-semibold">{row.status === 'new' ? 'Новое' : row.status === 'accepted' ? 'Принято оператором' : row.status === 'rejected' ? 'Отклонено' : 'Решено'}</span></div><h2 className="mt-2 text-lg font-semibold">{row.title}</h2><p className="mt-2 whitespace-pre-wrap text-sm">{row.description}</p><p className="mt-3 text-sm text-muted-foreground">{row.district} · {row.address} · {row.category === 'roads' ? 'Дороги' : row.category === 'water' ? 'Вода и канализация' : row.category === 'lighting' ? 'Освещение' : row.category === 'waste' ? 'Мусор' : row.category === 'infrastructure' ? 'Инфраструктура' : 'Другое'}</p>{!manager && row.phone && <p className="mt-1 text-sm">Телефон для связи: <a className="text-primary underline" href={`tel:${row.phone}`}>{row.phone}</a> <span className="text-xs text-muted-foreground">(не подтверждён по SMS)</span></p>}{manager && <p className="mt-1 text-xs text-muted-foreground">Контактные данные скрыты.</p>}{!manager && <div className="mt-4 flex flex-wrap gap-2">{row.status === 'new' && <><button disabled={busyId === row.id} onClick={() => act(row.id, 'accepted')} className="bg-primary px-4 py-2 text-sm font-semibold text-white">{busyId === row.id ? 'Сохраняем…' : 'Принять'}</button><button disabled={busyId === row.id} onClick={() => act(row.id, 'rejected')} className="border border-border px-4 py-2 text-sm">{busyId === row.id ? 'Сохраняем…' : 'Отклонить'}</button></>}{row.status === 'accepted' && <button disabled={busyId === row.id} onClick={() => act(row.id, 'resolved')} className="border border-border px-4 py-2 text-sm">{busyId === row.id ? 'Сохраняем…' : 'Отметить решённым'}</button>}{row.status === 'rejected' && <span className="text-xs text-muted-foreground">Заявка отклонена оператором.</span>}{row.status === 'resolved' && <span className="text-xs text-muted-foreground">Обращение закрыто.</span>}</div>}</article>)}</section>}
  </main>;
}

