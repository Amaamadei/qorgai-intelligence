'use client';

import { demoCases } from '@/data/cases';

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 px-4 backdrop-blur-sm sm:px-8">
      <div className="mx-auto flex h-12 max-w-[1880px] items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3 text-sm">
          <span className="font-semibold text-foreground">Кызылорда</span>
          <span aria-hidden="true" className="h-4 w-px bg-border" />
          <span className="truncate text-xs text-muted-foreground">Демонстрационные сообщения жителей</span>
        </div>
        <div aria-label={`${demoCases.length} обращений`} className="flex shrink-0 items-center gap-2 font-mono text-xs tabular-nums">
          <span className="text-muted-foreground">Обращения</span>
          <span id="case-count" className="font-semibold text-foreground">{demoCases.length}</span>
        </div>
      </div>
    </header>
  );
}
