import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function getWeekBounds(date: Date = new Date()) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - start.getDay() + 1); // Monday
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

export function categoryLabel(category: string): string {
  const labels: Record<string, string> = {
    ACADEMIC: 'Akademik',
    SOCIAL: 'Sosial',
    WORK: 'Kerja',
    EXTRACURRICULAR: 'UKM',
    REST: 'Istirahat',
    PERSONAL: 'Personal',
    OTHER: 'Lainnya',
  };
  return labels[category] ?? category;
}

export function categoryColor(category: string): string {
  const colors: Record<string, string> = {
    ACADEMIC: '#90CAF9',
    SOCIAL: '#FFAB91',
    WORK: '#B39DDB',
    EXTRACURRICULAR: '#A5D6A7',
    REST: '#80CBC4',
    PERSONAL: '#FF8A80',
    OTHER: '#F0EBE3',
  };
  return colors[category] ?? '#F0EBE3';
}

export function tierLimits(tier: string) {
  switch (tier) {
    case 'PREMIUM_PLUS':
      return {
        aiRecommendationsPerWeek: Infinity,
        gcalSync: true,
        gcalWrite: true,
        burnoutAlerts: true,
        balanceReports: true,
        statsHistoryDays: 365,
      };
    case 'PREMIUM':
      return {
        aiRecommendationsPerWeek: 10,
        gcalSync: true,
        gcalWrite: false,
        burnoutAlerts: true,
        balanceReports: true,
        statsHistoryDays: 90,
      };
    default:
      return {
        aiRecommendationsPerWeek: 3,
        gcalSync: false,
        gcalWrite: false,
        burnoutAlerts: false,
        balanceReports: false,
        statsHistoryDays: 14,
      };
  }
}
