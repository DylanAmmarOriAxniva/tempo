import type { Activity } from '@prisma/client';
import type { ConflictResolution } from '@/types';

const MIN_BUFFER_MINUTES = 15;

interface TimeRange {
  start: Date;
  end: Date;
}

function rangesOverlap(a: TimeRange, b: TimeRange): boolean {
  return a.start < b.end && b.start < a.end;
}

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

function formatISO(date: Date): string {
  return date.toISOString();
}

/**
 * Resolves schedule conflicts respecting is_locked as absolute constraints.
 * Only flexible (non-locked) activities can be moved.
 * Among flexible activities, lower priority_level is adjusted first.
 */
export function resolveConflicts(
  activities: Activity[],
  newActivity?: Pick<Activity, 'id' | 'title' | 'startTime' | 'endTime' | 'isLocked' | 'priorityLevel'>,
): ConflictResolution[] {
  const resolutions: ConflictResolution[] = [];
  const allActivities = newActivity
    ? [...activities.filter((a) => a.id !== newActivity.id), newActivity as Activity]
    : [...activities];

  const locked = allActivities.filter((a) => a.isLocked);
  const flexible = allActivities
    .filter((a) => !a.isLocked)
    .sort((a, b) => a.priorityLevel - b.priorityLevel);

  for (const flex of flexible) {
    const flexRange: TimeRange = { start: flex.startTime, end: flex.endTime };

    const conflicts = allActivities.filter(
      (other) =>
        other.id !== flex.id &&
        rangesOverlap(flexRange, { start: other.startTime, end: other.endTime }),
    );

    if (conflicts.length === 0) continue;

    const hasLockedConflict = conflicts.some((c) => c.isLocked);
    if (!hasLockedConflict) {
      const higherPriorityConflict = conflicts.find(
        (c) => !c.isLocked && c.priorityLevel > flex.priorityLevel,
      );
      if (higherPriorityConflict) continue;
    }

    for (const conflict of conflicts) {
      if (conflict.isLocked) {
        const duration = flex.endTime.getTime() - flex.startTime.getTime();
        const newStart = addMinutes(conflict.endTime, MIN_BUFFER_MINUTES);
        const newEnd = new Date(newStart.getTime() + duration);

        resolutions.push({
          activityId: flex.id,
          title: flex.title,
          suggestedStart: formatISO(newStart),
          suggestedEnd: formatISO(newEnd),
          reason: `"${flex.title}" bentrok dengan jadwal terkunci "${conflict.title}". Jadwal fleksibel dengan prioritas ${flex.priorityLevel} perlu digeser.`,
        });
      }
    }
  }

  return resolutions;
}

export function detectScheduleDensity(
  activities: Activity[],
  date: Date,
): { isDense: boolean; scheduledMinutes: number; freeMinutes: number; bufferCount: number } {
  const dayStart = new Date(date);
  dayStart.setHours(7, 0, 0, 0);
  const dayEnd = new Date(date);
  dayEnd.setHours(23, 0, 0, 0);

  const dayActivities = activities
    .filter((a) => a.startTime >= dayStart && a.startTime <= dayEnd)
    .sort((a, b) => a.startTime.getTime() - b.startTime.getTime());

  const totalDayMinutes = (dayEnd.getTime() - dayStart.getTime()) / 60_000;
  let scheduledMinutes = 0;
  let bufferCount = 0;

  for (const act of dayActivities) {
    scheduledMinutes += (act.endTime.getTime() - act.startTime.getTime()) / 60_000;
  }

  for (let i = 0; i < dayActivities.length - 1; i++) {
    const gap =
      (dayActivities[i + 1].startTime.getTime() - dayActivities[i].endTime.getTime()) / 60_000;
    if (gap >= MIN_BUFFER_MINUTES) bufferCount++;
  }

  const freeMinutes = totalDayMinutes - scheduledMinutes;
  const isDense = scheduledMinutes / totalDayMinutes > 0.75 || bufferCount === 0;

  return { isDense, scheduledMinutes, freeMinutes, bufferCount };
}

export function calculateBalance(
  activities: Activity[],
): { productivePct: number; socialPct: number; restPct: number; otherPct: number } {
  const categoryMinutes: Record<string, number> = {};
  let total = 0;

  for (const act of activities) {
    const mins = (act.endTime.getTime() - act.startTime.getTime()) / 60_000;
    categoryMinutes[act.category] = (categoryMinutes[act.category] ?? 0) + mins;
    total += mins;
  }

  if (total === 0) return { productivePct: 0, socialPct: 0, restPct: 0, otherPct: 0 };

  const productive =
    (categoryMinutes['ACADEMIC'] ?? 0) +
    (categoryMinutes['WORK'] ?? 0) +
    (categoryMinutes['EXTRACURRICULAR'] ?? 0);
  const social = categoryMinutes['SOCIAL'] ?? 0;
  const rest = categoryMinutes['REST'] ?? 0;
  const other = total - productive - social - rest;

  return {
    productivePct: Math.round((productive / total) * 100),
    socialPct: Math.round((social / total) * 100),
    restPct: Math.round((rest / total) * 100),
    otherPct: Math.round((other / total) * 100),
  };
}
