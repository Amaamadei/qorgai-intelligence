'use client';

import { useMemo, useState } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { NetworkGraph } from '@/components/NetworkGraph';
import { CaseCard } from '@/components/CaseCard';
import { demoCases, getSimilarCases } from '@/data/cases';

export default function NetworkPage() {
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(demoCases[0]?.id ?? null);
  const selectedCase = demoCases.find(item => item.id === selectedCaseId) ?? null;
  const relatedCases = useMemo(() => selectedCase ? getSimilarCases(selectedCase.id, 8) : [], [selectedCase]);

  const handleCaseClick = (caseId: string) => setSelectedCaseId(caseId);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="app-shell-main ml-60 min-h-screen">
        <Header />
        <div className="mx-auto flex max-w-[1800px] flex-col gap-4 p-5 md:h-[calc(100vh-4rem)] md:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Аналитика / граф объектов</p>
              <h1 className="text-2xl font-semibold tracking-tight">Связи между обращениями</h1>
              <p className="mt-1 text-sm text-muted-foreground">Связи рассчитаны по совпадению категории, района и формулировок.</p>
            </div>
            <label className="flex items-center gap-3 rounded border border-border bg-card px-3 py-2">
              <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Центр графа</span>
              <select value={selectedCaseId ?? ''} onChange={event => setSelectedCaseId(event.target.value)} className="max-w-[280px] bg-transparent text-sm text-foreground outline-none">
                {demoCases.map(item => <option key={item.id} value={item.id}>{item.id} · {item.title}</option>)}
              </select>
            </label>
          </div>

          <div className="grid min-h-[520px] flex-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
            <section className="overflow-hidden rounded border border-border bg-card">
              <NetworkGraph cases={demoCases} selectedCaseId={selectedCaseId} onCaseClick={handleCaseClick} />
            </section>
            <aside className="flex min-h-0 flex-col rounded border border-border bg-card">
              <div className="border-b border-border px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wider">Текущий узел</p>
                {selectedCase && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{selectedCase.id} · {selectedCase.title}</p>}
                <p className="mt-2 font-mono text-[10px] text-muted-foreground">{relatedCases.length} потенциальных связей</p>
              </div>
              <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
                {relatedCases.map(item => <CaseCard key={item.id} case={item} onClick={() => setSelectedCaseId(item.id)} selected={item.id === selectedCaseId} />)}
                {!relatedCases.length && <p className="p-4 text-sm text-muted-foreground">Для этого обращения похожих записей не найдено.</p>}
              </div>
              <p className="border-t border-border p-3 text-[10px] leading-4 text-muted-foreground">Связи — подсказки для проверки, а не доказательство общей причины. Все записи демонстрационные.</p>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
