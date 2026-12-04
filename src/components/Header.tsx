'use client';

import { demoCases } from '@/data/cases';

export function Header() {
  return (
    <header className="h-16 px-6 border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-30">
      <div className="flex items-center justify-between h-full">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-semibold text-foreground">QORGAI · Кызылорда</h1>
          <span className="px-2 py-0.5 text-xs font-medium bg-primary/10 text-primary rounded-full">
            ДЕМО-ДАННЫЕ
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-muted rounded-lg text-sm text-muted-foreground font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-success" />
            Синтетические данные
          </div>
          
          <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-lg text-sm font-mono">
            <span id="case-count" className="text-primary font-semibold">{demoCases.length}</span>
            <span className="text-muted-foreground">обращений</span>
          </div>
        </div>
      </div>
    </header>
  );
}
