'use client';

import { useState, useEffect } from 'react';
import type { Case } from '@/types/case';
import { getCategoryLabel, getStatusLabel, getPriorityLabel, getPriorityColor, getCategoryColor } from '@/lib/analytics';
import { getSimilarCases } from '@/data/cases';

interface CaseDetailPanelProps {
  case: Case | null;
  onClose: () => void;
}

interface AIAnalysisResult {
  summary: string;
  category: string;
  keywords: string[];
  priority: string;
  reasoning: string;
  confidence: number;
}

export function CaseDetailPanel({ case: c, onClose }: CaseDetailPanelProps) {
  const [similarCases, setSimilarCases] = useState<Case[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    if (c) {
      setSimilarCases(getSimilarCases(c.id, 5));
      setLoadingAI(true);
      fetch(`/api/ai/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ caseId: c.id }),
      })
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data) setAiAnalysis(data);
          setLoadingAI(false);
        })
        .catch(() => {
          setLoadingAI(false);
        });
    } else {
      setSimilarCases([]);
      setAiAnalysis(null);
    }
  }, [c]);

  if (!c) return null;

  return (
    <div className="fixed right-0 top-16 bottom-0 w-full max-w-md bg-card border-l border-border z-40 flex flex-col overflow-hidden animate-slide-in">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h2 className="font-semibold">Обращение</h2>
        <button
          onClick={onClose}
          className="p-2 rounded-lg hover:bg-muted transition-colors"
          aria-label="Close panel"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div className="space-y-3">
          <h3 className="text-lg font-medium text-foreground">{c.title}</h3>
          
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 text-sm font-medium rounded-full" style={{ backgroundColor: `${getCategoryColor(c.category)}20`, color: getCategoryColor(c.category) }}>
              {getCategoryLabel(c.category)}
            </span>
            <span className="px-3 py-1 text-sm font-medium rounded-full" style={{ backgroundColor: `${getPriorityColor(c.priority)}20`, color: getPriorityColor(c.priority) }}>
              {getPriorityLabel(c.priority)}
            </span>
            <span className="px-3 py-1 text-sm font-medium rounded-full bg-muted">
              {getStatusLabel(c.status)}
            </span>
          </div>
        </div>

        <div className="border-t border-border pt-4 space-y-3">
          <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">Описание</h4>
          <p className="text-sm text-foreground whitespace-pre-wrap">{c.description}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-border pt-4">
          <div>
            <p className="text-xs text-muted-foreground">Район</p>
            <p className="font-medium text-sm">{c.district}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Источник</p>
            <p className="font-medium text-sm capitalize">{c.source.replace('_', ' ')}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Поступило</p>
            <p className="font-medium text-sm">{new Date(c.created_at).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Координаты</p>
            <p className="font-medium text-sm font-mono text-xs">{c.latitude.toFixed(4)}, {c.longitude.toFixed(4)}</p>
          </div>
        </div>

        {aiAnalysis && (
          <div className="border-t border-border pt-4 space-y-3">
            <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              Анализ ИИ
            </h4>
            {loadingAI ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Анализируем…
              </div>
            ) : (
              <div className="space-y-3 text-sm">
                <p className="text-foreground">{aiAnalysis.summary}</p>
                <div className="flex flex-wrap gap-1">
                  {aiAnalysis.keywords.map((kw, i) => (
                    <span key={i} className="px-2 py-0.5 text-xs bg-muted rounded">{kw}</span>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground border-t border-border pt-2">
                  Уверенность модели: {Math.round(aiAnalysis.confidence * 100)}% • {aiAnalysis.reasoning}
                </p>
              </div>
            )}
          </div>
        )}

        {similarCases.length > 0 && (
          <div className="border-t border-border pt-4 space-y-3">
            <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">Похожие обращения ({similarCases.length})</h4>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {similarCases.map(sc => (
                <div key={sc.id} className="p-3 bg-muted rounded-lg hover:bg-muted/80 transition-colors cursor-pointer">
                  <p className="font-medium text-sm truncate">{sc.title}</p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                    <span className="px-1.5 py-0.5 rounded text-xs" style={{ backgroundColor: `${getCategoryColor(sc.category)}20`, color: getCategoryColor(sc.category) }}>
                      {getCategoryLabel(sc.category)}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-xs" style={{ backgroundColor: `${getPriorityColor(sc.priority)}20`, color: getPriorityColor(sc.priority) }}>
                      {getPriorityLabel(sc.priority)}
                    </span>
                    <span>{sc.district}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
