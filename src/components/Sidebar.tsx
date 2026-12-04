'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navigation = [
  { name: 'Обзор', href: '/' },
  { name: 'Обращения', href: '/cases' },
  { name: 'Карта', href: '/map' },
  { name: 'Связи', href: '/network' },
  { name: 'ИИ-аналитик', href: '/ai-analyst' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside aria-label="Основная навигация" className="app-top-nav border-b border-border">
      <div className="mx-auto max-w-[1880px] px-4 sm:px-8">
        <div className="flex h-14 items-center gap-3">
          <Link href="/" className="flex shrink-0 items-center gap-2.5 text-foreground" aria-label="QORGAI — обзор">
            <svg aria-hidden="true" viewBox="0 0 28 28" className="h-7 w-7" fill="none">
              <circle cx="13" cy="13" r="9.5" stroke="currentColor" strokeWidth="1.8" />
              <path d="m19.8 19.8 5 5" stroke="var(--primary)" strokeWidth="2" />
            </svg>
            <span className="text-[19px] font-semibold tracking-[-0.06em]">QORGAI</span>
          </Link>
          <span aria-hidden="true" className="h-6 w-px bg-border" />
          <span className="truncate text-sm text-muted-foreground sm:text-base">Городская аналитика · Кызылорда</span>
          <span className="ml-auto hidden font-mono text-[10px] tracking-[0.08em] text-muted-foreground sm:block">ДЕМО-СРЕДА</span>
        </div>
        <nav aria-label="Разделы платформы" className="-mx-4 flex h-12 items-stretch overflow-x-auto px-4 sm:-mx-8 sm:px-8">
          {navigation.map(item => {
            const active = pathname === item.href || (item.href === '/' && pathname === '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`mr-3 inline-flex min-h-11 shrink-0 items-center border-b-2 text-sm transition-colors sm:mr-7 ${active ? 'border-primary font-semibold text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="h-px bg-primary/70" />
    </aside>
  );
}
