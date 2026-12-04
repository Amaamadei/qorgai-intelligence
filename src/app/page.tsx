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

export default function Dashboard() {
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [filters, setFilters] = useState<MapFilters>({
    categories: [],
    statuses: [],
    priorities: [],
    districts: [],
    date_range: { from: null, to: null },
  });
  const [sortBy, setSortBy] = useState<'created_at' | 'priority' | 'category' | 'district'>('created_at');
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
      
      <div className="app-shell-main ml-60 flex min-h-screen flex-col">
        <Header />
        
        <div className="flex-1 flex overflow-hidden">
          {/* Main content area */}
          <div className={`flex-1 flex flex-col ${showFilters ? 'ml-72' : ''} ${showNetwork || showAI ? 'mr-96' : ''}`}>
            {/* Tab bar */}
            <div className="flex px-6 py-3 border-b border-border bg-card/50 backdrop-blur-sm">
              <button
                onClick={() => { setActiveTab('list'); setShowNetwork(false); setShowAI(false); }}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                  activeTab === 'list' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                Список
              </button>
              <button
                onClick={() => { setActiveTab('map'); setShowNetwork(false); setShowAI(false); }}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ml-2 ${
                  activeTab === 'map' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                Карта
              </button>
              <div className="flex-1" />
              <div className="flex items-center gap-2">
                <select
                  value={sortBy}
                  onChange={e => toggleSort(e.target.value as typeof sortBy)}
                  className="px-3 py-1.5 text-sm bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="created_at">По дате</option>
                  <option value="priority">По приоритету</option>
                  <option value="category">По категории</option>
                  <option value="district">По району</option>
                </select>
                <button
                  onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                  className="p-1.5 bg-muted border border-border rounded-lg hover:bg-muted/80 transition-colors"
                  aria-label={sortOrder === 'asc' ? 'Sort descending' : 'Sort ascending'}
                >
                  <svg className={`w-4 h-4 ${sortOrder === 'desc' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                  </svg>
                </button>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`p-2 rounded-lg transition-colors ${showFilters ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'}`}
                  aria-label={showFilters ? 'Hide filters' : 'Show filters'}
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
                <div className="flex flex-col h-full p-6">
                  <div className="mb-6">
                    <h1 className="text-2xl font-semibold mb-2">Проблемы города</h1>
                    <p className="text-muted-foreground">
                      {filteredCases.length} из {demoCases.length} обращений · Кызылорда
                      {filters.categories.length > 0 && ` • категорий: ${filters.categories.length}`}
                      {filters.statuses.length > 0 && ` • статусов: ${filters.statuses.length}`}
                      {filters.priorities.length > 0 && ` • приоритетов: ${filters.priorities.length}`}
                      {filters.districts.length > 0 && ` • районов: ${filters.districts.length}`}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
                    <StatCard title="Всего обращений" value={stats.total_cases} icon="file-text" />
                    <StatCard title="За 30 дней" value={stats.recent_count} icon="clock" color="var(--info)" />
                    <StatCard title="Критических" value={stats.by_priority.critical} icon="alert-triangle" color="var(--destructive)" />
                    <StatCard title="В работе" value={stats.by_status.in_progress} icon="loader" color="var(--warning)" />
                  </div>

                  <div className="flex-1 overflow-y-auto">
                    {sortedCases.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                        <svg className="w-16 h-16 mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p>По этим фильтрам обращений нет</p>
                        <button onClick={handleResetFilters} className="mt-4 text-primary hover:underline text-sm">
                          Сбросить фильтры
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {sortedCases.map(c => (
                          <CaseCard
                            key={c.id}
                            case={c}
                            onClick={() => handleCaseClick(c.id)}
                            selected={c.id === selectedCaseId}
                          />
                        ))}
                      </div>
                    )}
                  </div>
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
            <div className="fixed right-0 top-16 bottom-0 w-96 bg-card border-l border-border z-40 flex flex-col">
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

      <style jsx global>{`
        @keyframes slide-in {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slide-down {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-in { animation: slide-in 0.2s ease-out; }
        .animate-slide-down { animation: slide-down 0.15s ease-out; }
        .map-marker:hover { z-index: 1000; }
      `}</style>
    </div>
  );
}

function StatCard({ title, value, icon, color = 'var(--primary)' }: { title: string; value: number; icon: string; color?: string }) {
  const icons: Record<string, JSX.Element> = {
    'file-text': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
    'clock': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    'alert-triangle': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>,
    'loader': <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>,
  };

  return (
    <div className="p-4 bg-card border border-border rounded-lg">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
        </div>
        <div className="p-3 rounded-lg" style={{ backgroundColor: `${color}20` }}>
          <span style={{ color }}>{icons[icon]}</span>
        </div>
      </div>
    </div>
  );
}
