import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth-helpers';
import { BottomNav, AppHeader } from '@/components/layout/bottom-nav';
import { ActivityList } from '@/components/schedule/activity-card';
import { AIActions } from '@/components/ai/ai-actions';
import { Card, CardTitle } from '@/components/ui/card';
import { prisma } from '@/lib/prisma';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

export default async function DashboardPage() {
  const { session, error } = await getSession().then((s) =>
    s ? { session: s, error: null } : { session: null, error: true },
  );

  if (!session) redirect('/login');

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { subscription: true },
  });

  if (!user?.onboardingDone) redirect('/onboarding');

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [todayActivities, warnings] = await Promise.all([
    prisma.activity.findMany({
      where: {
        userId: session.user.id,
        startTime: { gte: today, lt: tomorrow },
        status: 'SCHEDULED',
      },
      orderBy: { startTime: 'asc' },
    }),
    prisma.burnoutWarning.findMany({
      where: { userId: session.user.id, dismissed: false },
      orderBy: { createdAt: 'desc' },
      take: 3,
    }),
  ]);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Selamat pagi';
    if (h < 17) return 'Selamat siang';
    return 'Selamat malam';
  };

  return (
    <div className="min-h-screen pb-24">
      <AppHeader
        title={`${greeting()}, ${user.name?.split(' ')[0] ?? 'kamu'}!`}
        subtitle={format(today, 'EEEE, d MMMM yyyy', { locale: idLocale })}
      />

      <div className="px-5 space-y-6">
        {warnings.length > 0 && (
          <Card variant="accent" className="border-l-4 border-l-tempo-coral">
            <CardTitle className="text-base text-tempo-coral">⚠️ {warnings[0].title}</CardTitle>
            <p className="text-sm text-tempo-dusk mt-1 line-clamp-3">{warnings[0].message}</p>
          </Card>
        )}

        <section>
          <h2 className="font-display font-semibold text-tempo-night mb-3">Jadwal Hari Ini</h2>
          <ActivityList
            activities={todayActivities.map((a) => ({
              ...a,
              startTime: a.startTime.toISOString(),
              endTime: a.endTime.toISOString(),
            }))}
          />
        </section>

        <AIActions tier={user.subscription?.tier ?? 'FREE'} />
      </div>

      <BottomNav />
    </div>
  );
}
