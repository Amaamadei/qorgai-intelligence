'use client';

import { useMemo, useState } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { CaseCard } from '@/components/CaseCard';
import { CaseDetailPanel } from '@/components/CaseDetailPanel';
import { demoCases } from '@/data/cases';
import { getCategoryLabel, getStatusLabel } from '@/lib/analytics';
import type { Case, CaseCategory, CaseStatus } from '@/types/case';

export default function CasesPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CaseCategory | ''>('');
  const [status, setStatus] = useState<CaseStatus | ''>('');
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);

  const filteredCases = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('ru');
    return demoCases.filter(item => {
      const matchesQuery = !normalizedQuery || [item.id, item.title, item.description, item.district].some(value => value.toLocaleLowerCase('ru').includes(normalizedQuery));
      return matchesQuery && (!category || item.category === category) && (!status || item.status === status);
    });
  }, [query, category, status]);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="app-shell-main ml-60 min-h-screen">
        <Header />
        <div className="mx-auto max-w-[1600px] p-5 md:p-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Реестр / Кызылорда</p>
              <h1 className="text-2xl font-semibold tracking-tight">Обращения</h1>
              <p className="mt-1 text-sm text-muted-foreground">Поиск и просмотр демонстрационных городских сообщений</p>
            </div>
            <span className="font-mono text-xs text-muted-foreground">{filteredCases.length} / {demoCases.length} записей</span>
          </div>

          <section className="mb-5 grid gap-3 rounded border border-border bg-card p-4 md:grid-cols-[minmax(220px,1fr)_220px_220px]">
            <label className="block">
              <span className="mb-1.5 block text-[11px] uppercase tracking-wider text-muted-foreground">Поиск по тексту, району или ID</span>
              <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Например, выбоина или CASE-00017" className="w-full rounded-sm border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[11px] uppercase tracking-wider text-muted-foreground">Категория</span>
              <select value={category} onChange={event => setCategory(event.target.value as CaseCategory | '')} className="w-full rounded-sm border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary">
                <option value="">Все категории</option>
                {(['water', 'lighting', 'roads', 'waste', 'infrastructure', 'other'] as CaseCategory[]).map(value => <option key={value} value={value}>{getCategoryLabel(value)}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[11px] uppercase tracking-wider text-muted-foreground">Статус</span>
              <select value={status} onChange={event => setStatus(event.target.value as CaseStatus | '')} className="w-full rounded-sm border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary">
                <option value="">Все статусы</option>
                {(['new', 'in_progress', 'resolved', 'closed', 'rejected'] as CaseStatus[]).map(value => <option key={value} value={value}>{getStatusLabel(value)}</option>)}
              </select>
            </label>
          </section>

          {filteredCases.length ? (
            <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filteredCases.map(item => <CaseCard key={item.id} case={item} onClick={() => setSelectedCase(item)} selected={selectedCase?.id === item.id} />)}
            </section>
          ) : (
            <div className="rounded border border-border bg-card px-5 py-14 text-center text-sm text-muted-foreground">По заданным условиям обращений нет.</div>
          )}
        </div>
      </main>
      {selectedCase && <CaseDetailPanel case={selectedCase} onClose={() => setSelectedCase(null)} />}
    </div>
  );
}
