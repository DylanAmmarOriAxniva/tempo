import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth-helpers';
import { BottomNav, AppHeader } from '@/components/layout/bottom-nav';
import { ActivityList } from '@/components/schedule/activity-card';
import { prisma } from '@/lib/prisma';

export default async function CalendarPage() {
  const session = await getSession();
  if (!session?.user?.id) redirect('/login');

  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay() + 1);
  weekStart.setHours(0, 0, 0, 0);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 7);

  const activities = await prisma.activity.findMany({
    where: {
      userId: session.user.id,
      startTime: { gte: weekStart, lt: weekEnd },
    },
    orderBy: { startTime: 'asc' },
  });

  const grouped = activities.reduce<Record<string, typeof activities>>((acc, act) => {
    const day = act.startTime.toISOString().split('T')[0];
    if (!acc[day]) acc[day] = [];
    acc[day].push(act);
    return acc;
  }, {});

  return (
    <div className="min-h-screen pb-24">
      <AppHeader title="Kalender" subtitle="Jadwal minggu ini" />

      <div className="px-5 space-y-6">
        {Object.entries(grouped).map(([day, acts]) => (
          <section key={day}>
            <h2 className="font-display font-semibold text-tempo-night mb-3">
              {new Date(day + 'T00:00:00').toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            </h2>
            <ActivityList
              activities={acts.map((a) => ({
                ...a,
                startTime: a.startTime.toISOString(),
                endTime: a.endTime.toISOString(),
              }))}
            />
          </section>
        ))}

        {activities.length === 0 && (
          <ActivityList activities={[]} />
        )}
      </div>

      <BottomNav />
    </div>
  );
}
