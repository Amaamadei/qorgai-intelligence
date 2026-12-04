'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navigation = [
  { name: 'Обзор', href: '/', icon: 'M4 6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6zM14 6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2V6zM4 16a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2zM14 16a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-2z' },
  { name: 'Карта', href: '/map', icon: 'M17.593 3.322c1.1.128 2.227.22 3.352.282 1.395.072 2.725.213 4.194.324.407.047.718.246.797.539.066.248-.017.536-.223.807-2.37 2.862-4.803 5.546-7.389 7.956a12.062 12.062 0 0 1-1.584 1.017 3.263 3.263 0 0 1-.644.076 13.356 13.356 0 0 1-5.315-1.842c-2.643-1.13-4.956-2.572-6.938-4.127-2.222-1.733-4.27-3.635-5.893-5.628-.265-.325-.345-.795-.153-1.18.182-.366.516-.63.942-.763 2.949-.91 5.624-2.017 7.878-3.282ZM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Z' },
  { name: 'Обращения', href: '/cases', icon: 'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h2M9 3h6v2H9V3z' },
  { name: 'Связи', href: '/network', icon: 'M18 13a2 2 0 0 1-4 0V7a2 2 0 0 1 4 0v6Zm-5-1.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM6 17a2 2 0 0 1 4 0v-5.5a2 2 0 0 1-4 0V17ZM4 9.5A2.5 2.5 0 1 0 6.5 12 2.5 2.5 0 0 0 4 9.5Z' },
  { name: 'ИИ-аналитик', href: '/ai-analyst', icon: 'M12 8V4H8M12 16v4h-4M4 12H2M20 12h-2M6.34 6.34 4.93 4.93M17.07 17.07l-1.41 1.41M14 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z' },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside aria-label="Основная навигация" className={`fixed left-0 top-0 h-full bg-card border-r border-border transition-all duration-200 z-40 ${collapsed ? 'w-14' : 'w-60'}`}>
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between h-16 px-4 border-b border-border">
          {!collapsed && (
          <span className="font-semibold text-lg tracking-[0.16em] text-foreground">QORGAI</span>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label={collapsed ? 'Развернуть меню' : 'Свернуть меню'}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {collapsed ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              )}
            </svg>
          </button>
        </div>
        
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                } ${collapsed ? 'justify-center' : ''}`}
                title={collapsed ? item.name : undefined}
              >
                <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                </svg>
                {!collapsed && <span className="font-medium">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border">
          <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
            <div className="w-2 h-2 rounded-full bg-success" title="Система работает" />
            {!collapsed && <span className="text-sm text-muted-foreground">Система готова</span>}
          </div>
        </div>
      </div>
    </aside>
  );
}
