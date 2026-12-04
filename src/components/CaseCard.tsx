'use client';

import type { Case } from '@/types/case';
import { getCategoryLabel, getStatusLabel, getPriorityLabel, getPriorityColor, getCategoryColor } from '@/lib/analytics';

interface CaseCardProps {
  case: Case;
  onClick?: () => void;
  selected?: boolean;
}

export function CaseCard({ case: c, onClick, selected }: CaseCardProps) {
  return (
    <button
      type="button"
      aria-label={`Открыть обращение ${c.id}: ${c.title}`}
      aria-pressed={selected}
      className={`group relative block w-full min-w-0 border-b border-border bg-transparent px-3 py-3 text-left transition-colors hover:bg-muted/70 ${selected ? 'border-l-2 border-l-primary bg-muted/60' : ''}`}
      onClick={onClick}
    >
      <div className="flex min-w-0 items-start gap-3">
        <span aria-hidden="true" className="mt-1 h-5 w-0.5 shrink-0" style={{ backgroundColor: getCategoryColor(c.category) }} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-[10px] text-muted-foreground">{c.id} · {c.district}</p>
              <h3 className="mt-0.5 line-clamp-2 text-sm font-medium leading-5 text-foreground">{c.title}</h3>
            </div>
            <span className="shrink-0 pt-0.5 text-xs font-semibold" style={{ color: getPriorityColor(c.priority) }}>{getPriorityLabel(c.priority)}</span>
          </div>
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{c.description}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
            <span>{getCategoryLabel(c.category)}</span>
            <span>{getStatusLabel(c.status)}</span>
            <span>{new Date(c.created_at).toLocaleDateString('ru-RU')}</span>
          </div>
        </div>
      </div>
    </button>
  );
}
