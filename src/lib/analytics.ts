import type { Case, CaseCategory, CaseStatus, CasePriority, DashboardStats, MapFilters } from '@/types/case';
import { demoCases } from '@/data/cases';

export type { MapFilters };

export function getDashboardStats(): DashboardStats {
  const stats: DashboardStats = {
    total_cases: demoCases.length,
    by_category: {
      water: 0,
      lighting: 0,
      roads: 0,
      waste: 0,
      infrastructure: 0,
      other: 0,
    },
    by_status: {
      new: 0,
      in_progress: 0,
      resolved: 0,
      closed: 0,
      rejected: 0,
    },
    by_priority: {
      low: 0,
      medium: 0,
      high: 0,
      critical: 0,
    },
    by_district: {},
    recent_count: 0,
  };

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  demoCases.forEach(c => {
    stats.by_category[c.category]++;
    stats.by_status[c.status]++;
    stats.by_priority[c.priority]++;
    stats.by_district[c.district] = (stats.by_district[c.district] || 0) + 1;
    
    if (new Date(c.created_at) >= thirtyDaysAgo) {
      stats.recent_count++;
    }
  });

  return stats;
}

export function filterCases(cases: Case[], filters: MapFilters): Case[] {
  return cases.filter(c => {
    if (filters.categories.length > 0 && !filters.categories.includes(c.category)) return false;
    if (filters.statuses.length > 0 && !filters.statuses.includes(c.status)) return false;
    if (filters.priorities.length > 0 && !filters.priorities.includes(c.priority)) return false;
    if (filters.districts.length > 0 && !filters.districts.includes(c.district)) return false;
    if (filters.date_range.from && new Date(c.created_at) < new Date(filters.date_range.from)) return false;
    if (filters.date_range.to && new Date(c.created_at) > new Date(filters.date_range.to)) return false;
    return true;
  });
}

export function sortCases(cases: Case[], sortBy: string, sortOrder: 'asc' | 'desc'): Case[] {
  return [...cases].sort((a, b) => {
    let comparison = 0;
    switch (sortBy) {
      case 'created_at':
        comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        break;
      case 'priority':
        const priorityOrder: Record<CasePriority, number> = { critical: 4, high: 3, medium: 2, low: 1 };
        comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
        break;
      case 'category':
        comparison = a.category.localeCompare(b.category);
        break;
      case 'district':
        comparison = a.district.localeCompare(b.district);
        break;
      default:
        comparison = 0;
    }
    return sortOrder === 'asc' ? comparison : -comparison;
  });
}

export function calculatePriority(caseData: Partial<Case>): CasePriority {
  let score = 0;
  
  if (caseData.category === 'water') score += 3;
  else if (caseData.category === 'roads') score += 2;
  else if (caseData.category === 'infrastructure') score += 2;
  else score += 1;
  
  if (caseData.description && caseData.description.length > 200) score += 1;
  if (caseData.description && /urgent|emergency|danger|hazard|risk|immediate/i.test(caseData.description)) score += 2;
  
  if (score >= 6) return 'critical';
  if (score >= 4) return 'high';
  if (score >= 2) return 'medium';
  return 'low';
}

export function getCategoryLabel(category: CaseCategory): string {
  const labels: Record<CaseCategory, string> = {
    water: 'Вода и канализация',
    lighting: 'Уличное освещение',
    roads: 'Дороги и транспорт',
    waste: 'Вывоз отходов',
    infrastructure: 'Городская инфраструктура',
    other: 'Другое',
  };
  return labels[category];
}

export function getStatusLabel(status: CaseStatus): string {
  const labels: Record<CaseStatus, string> = {
    new: 'Новое',
    in_progress: 'В работе',
    resolved: 'Решено',
    closed: 'Закрыто',
    rejected: 'Отклонено',
  };
  return labels[status];
}

export function getPriorityLabel(priority: CasePriority): string {
  const labels: Record<CasePriority, string> = {
    low: 'Низкий',
    medium: 'Средний',
    high: 'Высокий',
    critical: 'Критический',
  };
  return labels[priority];
}

export function getPriorityColor(priority: CasePriority): string {
  const colors: Record<CasePriority, string> = {
    low: 'var(--success)',
    medium: 'var(--warning)',
    high: '#a63d12',
    critical: 'var(--destructive)',
  };
  return colors[priority];
}

export function getCategoryColor(category: CaseCategory): string {
  const colors: Record<CaseCategory, string> = {
    water: '#256b86',
    lighting: '#825900',
    roads: '#315f91',
    waste: '#247247',
    infrastructure: '#795d31',
    other: '#59616d',
  };
  return colors[category];
}
