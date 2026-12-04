'use client';

import { useState, useEffect } from 'react';
import type { MapFilters, CaseCategory, CaseStatus, CasePriority } from '@/types/case';
import { demoCases } from '@/data/cases';
import { getCategoryLabel, getStatusLabel, getPriorityLabel } from '@/lib/analytics';

interface FilterPanelProps {
  filters: MapFilters;
  onChange: (filters: MapFilters) => void;
  onReset: () => void;
}

const categories: CaseCategory[] = ['water', 'lighting', 'roads', 'waste', 'infrastructure', 'other'];
const statuses: CaseStatus[] = ['new', 'in_progress', 'resolved', 'closed', 'rejected'];
const priorities: CasePriority[] = ['low', 'medium', 'high', 'critical'];

export function FilterPanel({ filters, onChange, onReset }: FilterPanelProps) {
  const [expanded, setExpanded] = useState<string[]>(['categories']);
  const districts = [...new Set(demoCases.map(c => c.district))].sort();

  const toggleSection = (section: string) => {
    setExpanded(prev => prev.includes(section) 
      ? prev.filter(s => s !== section) 
      : [...prev, section]
    );
  };

  const handleCategoryChange = (category: CaseCategory) => {
    const newCategories = filters.categories.includes(category)
      ? filters.categories.filter(c => c !== category)
      : [...filters.categories, category];
    onChange({ ...filters, categories: newCategories });
  };

  const handleStatusChange = (status: CaseStatus) => {
    const newStatuses = filters.statuses.includes(status)
      ? filters.statuses.filter(s => s !== status)
      : [...filters.statuses, status];
    onChange({ ...filters, statuses: newStatuses });
  };

  const handlePriorityChange = (priority: CasePriority) => {
    const newPriorities = filters.priorities.includes(priority)
      ? filters.priorities.filter(p => p !== priority)
      : [...filters.priorities, priority];
    onChange({ ...filters, priorities: newPriorities });
  };

  const handleDistrictChange = (district: string) => {
    const newDistricts = filters.districts.includes(district)
      ? filters.districts.filter(d => d !== district)
      : [...filters.districts, district];
    onChange({ ...filters, districts: newDistricts });
  };

  const hasActiveFilters = filters.categories.length > 0 || filters.statuses.length > 0 || 
    filters.priorities.length > 0 || filters.districts.length > 0 || 
    filters.date_range.from || filters.date_range.to;

  return (
    <div className="fixed left-64 top-16 bottom-0 w-72 bg-card border-r border-border z-30 flex flex-col overflow-hidden">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h2 className="font-semibold">Filters</h2>
        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="text-xs text-primary hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <FilterSection
          title="Categories"
          key="categories"
          expanded={expanded.includes('categories')}
          onToggle={() => toggleSection('categories')}
        >
          <div className="space-y-2">
            {categories.map(cat => (
              <label key={cat} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.categories.includes(cat)}
                  onChange={() => handleCategoryChange(cat)}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-sm capitalize">{getCategoryLabel(cat)}</span>
              </label>
            ))}
          </div>
        </FilterSection>

        <FilterSection
          title="Status"
          key="statuses"
          expanded={expanded.includes('statuses')}
          onToggle={() => toggleSection('statuses')}
        >
          <div className="space-y-2">
            {statuses.map(status => (
              <label key={status} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.statuses.includes(status)}
                  onChange={() => handleStatusChange(status)}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-sm capitalize">{getStatusLabel(status)}</span>
              </label>
            ))}
          </div>
        </FilterSection>

        <FilterSection
          title="Priority"
          key="priorities"
          expanded={expanded.includes('priorities')}
          onToggle={() => toggleSection('priorities')}
        >
          <div className="space-y-2">
            {priorities.map(priority => (
              <label key={priority} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.priorities.includes(priority)}
                  onChange={() => handlePriorityChange(priority)}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-sm capitalize">{getPriorityLabel(priority)}</span>
              </label>
            ))}
          </div>
        </FilterSection>

        <FilterSection
          title="Districts"
          key="districts"
          expanded={expanded.includes('districts')}
          onToggle={() => toggleSection('districts')}
        >
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {districts.map(district => (
              <label key={district} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.districts.includes(district)}
                  onChange={() => handleDistrictChange(district)}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-sm">{district}</span>
              </label>
            ))}
          </div>
        </FilterSection>

        <FilterSection
          title="Date Range"
          key="dates"
          expanded={expanded.includes('dates')}
          onToggle={() => toggleSection('dates')}
        >
          <div className="space-y-3">
            <div>
              <label className="text-xs text-muted-foreground block mb-1">From</label>
              <input
                type="date"
                value={filters.date_range.from || ''}
                onChange={e => onChange({ ...filters, date_range: { ...filters.date_range, from: e.target.value || null } })}
                className="w-full px-3 py-2 text-sm bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">To</label>
              <input
                type="date"
                value={filters.date_range.to || ''}
                onChange={e => onChange({ ...filters, date_range: { ...filters.date_range, to: e.target.value || null } })}
                className="w-full px-3 py-2 text-sm bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </FilterSection>
      </div>
    </div>
  );
}

function FilterSection({ title, children, expanded, onToggle }: { 
  title: string; 
  children: React.ReactNode; 
  expanded: boolean; 
  onToggle: () => void;
}) {
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center justify-between bg-muted hover:bg-muted/80 transition-colors"
      >
        <span className="font-medium text-sm">{title}</span>
        <svg className={`w-4 h-4 text-muted-foreground transition-transform ${expanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {expanded && (
        <div className="p-4 border-t border-border animate-slide-down">
          {children}
        </div>
      )}
    </div>
  );
}