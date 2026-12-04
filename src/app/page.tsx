'use client';

import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { CaseCard } from '@/components/CaseCard';
import { CaseDetailPanel } from '@/components/CaseDetailPanel';
import { FilterPanel } from '@/components/FilterPanel';
import { MapComponent } from '@/components/MapComponent';
import { NetworkGraph } from '@/components/NetworkGraph';
import { AIAnalyst } from '@/components/AIAnalyst';
import { demoCases, getSimilarCases } from '@/data/cases';
import { filterCases, sortCases, getDashboardStats, type MapFilters } from '@/lib/analytics';
import type { Case } from '@/types/case';
import { getCategoryColor, getCategoryLabel, getPriorityColor, getPriorityLabel, getStatusLabel } from '@/lib/analytics';

export default function Dashboard() {
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [filters, setFilters] = useState<MapFilters>({
    categories: [],
    statuses: [],
    priorities: [],
    districts: [],
    date_range: { from: null, to: null },
  });
  const [sortBy, setSortBy] = useState<'created_at' | 'priority' | 'category' | 'district'>('priority');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [activeTab, setActiveTab] = useState<'list' | 'map'>('list');
  const [showFilters, setShowFilters] = useState(false);
  const [showNetwork, setShowNetwork] = useState(false);
  const [showAI, setShowAI] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'map') setActiveTab('map');
    if (params.get('tab') === 'ai') setShowAI(true);
    if (params.get('tab') === 'network') setShowNetwork(true);
  }, []);

  const filteredCases = filterCases(demoCases, filters);
  const sortedCases = sortCases(filteredCases, sortBy, sortOrder);
  const stats = getDashboardStats();
  const selectedCase = demoCases.find(c => c.id === selectedCaseId) || null;

  const handleCaseClick = (caseId: string) => {
    setSelectedCaseId(caseId);
    if (showNetwork) setShowNetwork(false);
    if (showAI) setShowAI(false);
  };

  const handleCloseDetail = () => {
    setSelectedCaseId(null);
  };

  const handleResetFilters = () => {
    setFilters({
      categories: [],
      statuses: [],
      priorities: [],
      districts: [],
      date_range: { from: null, to: null },
    });
  };

  const toggleSort = (field: typeof sortBy) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      
      <div className="app-shell-main flex min-h-screen min-w-0 flex-col">
        <Header />
        
        <div className="flex min-w-0 flex-1 overflow-hidden">
          {/* Main content area */}
          <div className={`flex min-w-0 flex-1 flex-col ${showFilters ? 'ml-0 md:ml-72' : ''} ${showNetwork || showAI ? 'md:mr-96' : ''}`}>
            {/* Tab bar */}
            <div className="flex flex-wrap items-center gap-2 border-b border-border bg-card px-3 py-2 sm:px-6 sm:py-3">
              <div className="flex items-center gap-1">
              <button
                onClick={() => { setActiveTab('list'); setShowNetwork(false); setShowAI(false); }}
                className={`min-h-11 px-3 py-2 text-sm font-medium rounded-t-lg transition-colors sm:px-4 ${
                  activeTab === 'list' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                Список
              </button>
              <button
                onClick={() => { setActiveTab('map'); setShowNetwork(false); setShowAI(false); }}
                className={`min-h-11 px-3 py-2 text-sm font-medium rounded-t-lg transition-colors sm:px-4 ${
                  activeTab === 'map' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                Карта
              </button>
              </div>
              <div className="ml-auto flex min-w-0 items-center gap-2">
                <select
                  value={sortBy}
                  onChange={e => toggleSort(e.target.value as typeof sortBy)}
                  aria-label="Сортировать обращения"
                  className="min-w-0 max-w-[142px] rounded-lg border border-border bg-muted px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary sm:max-w-none sm:px-3"
                >
                  <option value="created_at">По дате</option>
                  <option value="priority">По приоритету</option>
                  <option value="category">По категории</option>
                  <option value="district">По району</option>
                </select>
                <button
                  onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                  className="min-h-11 min-w-11 rounded-lg border border-border bg-muted p-1.5 transition-colors hover:bg-muted/80"
                  aria-label={sortOrder === 'asc' ? 'Сортировать по убыванию' : 'Сортировать по возрастанию'}
                >
                  <svg className={`w-4 h-4 ${sortOrder === 'desc' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                  </svg>
                </button>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`min-h-11 min-w-11 rounded-lg p-2 transition-colors ${showFilters ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'}`}
                  aria-label={showFilters ? 'Скрыть фильтры' : 'Показать фильтры'}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 18a1 1 0 001-1v-2.586a1 1 0 01.293-.707l6.414-6.414a1 1 0 01.293-.707H19a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V19l4-4v6.586a1 1 0 01-.293.707L15.707 18.293A1 1 0 0015 18H9z" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden">
              {activeTab === 'list' && (
                <div className="flex h-full min-w-0 flex-col overflow-y-auto">
                  <section className="border-b border-border px-4 py-5 sm:px-7 sm:py-7">
                    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Оперативная сводка · Кызылорда</p>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Городские обращения</h1>
                        <p className="mt-1 text-sm text-muted-foreground">Приоритеты, районы и ход обработки сообщений жителей.</p>
                      </div>
                      <span className="font-mono text-xs text-muted-foreground">ДЕМО · {filteredCases.length} ИЗ {demoCases.length}</span>
                    </div>
                    <div aria-label="Краткая сводка обращений" className="grid grid-cols-2 gap-y-4 border-t border-border pt-4 sm:grid-cols-4 sm:gap-6">
                      <SummaryValue label="Всего сообщений" value={stats.total_cases} />
                      <SummaryValue label="За последние 30 дней" value={stats.recent_count} />
                      <SummaryValue label="Критический приоритет" value={stats.by_priority.critical} valueClass="text-destructive" />
                      <SummaryValue label="В работе" value={stats.by_status.in_progress} valueClass="text-warning" />
                    </div>
                  </section>

                  <section className="grid min-h-0 min-w-0 flex-1 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.8fr)]">
                    <div className="relative min-h-[380px] border-b border-border xl:min-h-[560px] xl:border-b-0 xl:border-r">
                      <div className="absolute left-4 top-4 z-10 max-w-[calc(100%-2rem)] border-l-2 border-primary bg-background px-3 py-2 sm:left-6 sm:top-6">
                        <h2 className="text-sm font-medium">Распределение обращений</h2>
                        <p className="mt-0.5 text-xs text-muted-foreground">Точки примерные и показывают районы, не точные адреса.</p>
                      </div>
                      <MapComponent cases={demoCases} filters={filters} selectedCaseId={selectedCaseId} onCaseClick={handleCaseClick} />
                    </div>

                    <div className="flex min-h-0 min-w-0 flex-col">
                      <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-5">
                        <div><h2 className="font-medium">На контроле</h2><p className="text-xs text-muted-foreground">Сначала наиболее срочные</p></div>
                        <button type="button" onClick={() => setSortBy('priority')} className="min-h-10 px-2 text-xs text-primary hover:text-foreground">Приоритет</button>
                      </div>
                      <div className="min-h-0 flex-1 overflow-y-auto">
                        {sortedCases.length ? sortedCases.slice(0, 16).map(c => (
                          <button type="button" key={c.id} onClick={() => handleCaseClick(c.id)} className={`block w-full border-b border-border px-4 py-3 text-left transition-colors hover:bg-muted/70 sm:px-5 ${c.id === selectedCaseId ? 'border-l-2 border-l-primary bg-muted/50' : ''}`}>
                            <div className="flex items-center justify-between gap-3">
                              <span className="font-mono text-[10px] text-muted-foreground">{c.id} · {c.district}</span>
                              <span className="shrink-0 text-[11px] font-medium" style={{ color: getPriorityColor(c.priority) }}>{getPriorityLabel(c.priority)}</span>
                            </div>
                            <h3 className="mt-1 line-clamp-2 text-sm font-medium leading-5">{c.title}</h3>
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-0.5" aria-hidden="true" style={{ backgroundColor: getCategoryColor(c.category) }} />{getCategoryLabel(c.category)}</span>
                              <span>{getStatusLabel(c.status)}</span>
                            </div>
                          </button>
                        )) : <div className="p-6 text-sm text-muted-foreground">Ничего не найдено. <button onClick={handleResetFilters} className="text-primary underline">Сбросить фильтры</button></div>}
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {activeTab === 'map' && (
                <div className="h-full relative">
                  <div className="absolute left-4 top-4 z-10 max-w-sm rounded-lg border border-border bg-card/95 p-4 shadow-lg backdrop-blur-sm">
                    <h2 className="font-semibold">Карта обращений · Кызылорда</h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {filteredCases.length} обращений. Данные и точки на карте синтетические; это демонстрация, а не карта подтверждённых проблем.
                    </p>
                  </div>
                  <MapComponent
                    cases={demoCases}
                    filters={filters}
                    selectedCaseId={selectedCaseId}
                    onCaseClick={handleCaseClick}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Filters panel */}
          {showFilters && (
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              onReset={handleResetFilters}
            />
          )}

          {/* Right side panels */}
          {(selectedCaseId || showNetwork || showAI) && (
            <div className="app-floating-panel fixed inset-x-0 bottom-0 z-40 flex w-full flex-col border-l border-border bg-card sm:right-0 sm:left-auto sm:w-96">
              <div className="flex border-b border-border">
                <button
                  onClick={() => { setShowNetwork(false); setShowAI(false); }}
                  className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                    !showNetwork && !showAI && selectedCaseId
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  Обращение
                </button>
                <button
                  onClick={() => { setShowNetwork(true); setShowAI(false); }}
                  className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                    showNetwork
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  Связи
                </button>
                <button
                  onClick={() => { setShowAI(true); setShowNetwork(false); }}
                  className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                    showAI
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  ИИ-аналитик
                </button>
              </div>

              <div className="flex-1 overflow-hidden">
                {showNetwork && (
                  <NetworkGraph
                    cases={demoCases}
                    selectedCaseId={selectedCaseId}
                    onCaseClick={handleCaseClick}
                  />
                )}
                {showAI && (
                  <AIAnalyst
                    cases={demoCases}
                    selectedCaseId={selectedCaseId}
                  />
                )}
                {!showNetwork && !showAI && selectedCaseId && (
                  <CaseDetailPanel
                    case={selectedCase}
                    onClose={handleCloseDetail}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SummaryValue({ label, value, valueClass = 'text-foreground' }: { label: string; value: number; valueClass?: string }) {
  return <div className="flex min-w-0 flex-col items-start gap-0.5"><span className="text-xs leading-4 text-muted-foreground sm:text-[11px]">{label}</span><strong className={`font-mono text-xl tabular-nums sm:text-2xl ${valueClass}`}>{value}</strong></div>;
}
