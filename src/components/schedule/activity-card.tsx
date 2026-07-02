'use client';

import { categoryColor, categoryLabel, cn } from '@/lib/utils';
import { Lock } from 'lucide-react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

interface Activity {
  id: string;
  title: string;
  category: string;
  startTime: string;
  endTime: string;
  isLocked: boolean;
  priorityLevel: number;
  status: string;
  location?: string | null;
}

export function ActivityCard({ activity, onClick }: { activity: Activity; onClick?: () => void }) {
  const color = categoryColor(activity.category);

  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-tempo bg-white shadow-card p-4 transition-all hover:shadow-soft active:scale-[0.99]"
    >
      <div className="flex items-start gap-3">
        <div className="w-1 self-stretch rounded-full" style={{ backgroundColor: color }} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-tempo-night truncate">{activity.title}</h3>
            {activity.isLocked && <Lock size={14} className="text-tempo-lavender shrink-0" />}
          </div>
          <p className="text-xs text-tempo-dusk/60 mt-0.5">
            {format(new Date(activity.startTime), 'HH:mm', { locale: idLocale })}
            {' – '}
            {format(new Date(activity.endTime), 'HH:mm', { locale: idLocale })}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <span
              className="text-[10px] px-2 py-0.5 rounded-full font-medium"
              style={{ backgroundColor: color + '33', color }}
            >
              {categoryLabel(activity.category)}
            </span>
            {!activity.isLocked && (
              <span className="text-[10px] text-tempo-dusk/40">
                Prioritas {activity.priorityLevel}
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}

export function ActivityList({ activities }: { activities: Activity[] }) {
  if (activities.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-tempo-dusk/50 text-sm">Belum ada jadwal hari ini</p>
        <p className="text-tempo-dusk/30 text-xs mt-1">Tap + untuk menambah aktivitas</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {activities.map((a) => (
        <ActivityCard key={a.id} activity={a} />
      ))}
    </div>
  );
}
