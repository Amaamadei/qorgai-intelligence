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
    <div
      role="button"
      tabIndex={0}
      aria-label={`Открыть обращение ${c.id}: ${c.title}`}
      className={`group relative w-full rounded-lg border border-border bg-card p-4 text-left transition-all duration-150 hover:border-primary/60 hover:bg-[#202226] ${
        selected ? 'border-primary bg-primary/5' : ''
      }`}
      onClick={onClick}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick?.();
        }
      }}
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${getCategoryColor(c.category)}20` }}>
          <svg className="w-5 h-5" style={{ color: getCategoryColor(c.category) }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {c.category === 'water' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M18.07 5.93l1.41-1.41" />}
            {c.category === 'lighting' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />}
            {c.category === 'roads' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343M13.949 14.949A8 8 0 0010.051 11.051m12.728 0A8 8 0 013.272 11.051m12.728 3.898A8 8 0 013.272 18.657m0-7.606A8 8 0 0010.051 7.343" />}
            {c.category === 'waste' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11l-7 7-7-7M12 3v18M8 11h8" />}
            {c.category === 'infrastructure' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />}
            {c.category === 'other' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />}
          </svg>
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-medium text-foreground truncate pr-2">{c.title}</h3>
            <span 
              className="px-2 py-0.5 text-xs font-medium rounded-full flex-shrink-0"
              style={{ backgroundColor: `${getPriorityColor(c.priority)}20`, color: getPriorityColor(c.priority) }}
            >
              {getPriorityLabel(c.priority)}
            </span>
          </div>
          
          <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{c.description}</p>
          
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-muted" style={{ borderColor: getCategoryColor(c.category) }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: getCategoryColor(c.category) }} />
              {getCategoryLabel(c.category)}
            </span>
            <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-muted">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              {c.district}
            </span>
            <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-muted">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              {new Date(c.created_at).toLocaleDateString()}
            </span>
            <span className="px-2 py-0.5 text-xs rounded bg-muted capitalize">{getStatusLabel(c.status)}</span>
          </div>
        </div>
      </div>
      
      {selected && (
        <div className="absolute inset-0 border-2 border-primary rounded-lg pointer-events-none" />
      )}
    </div>
  );
}
