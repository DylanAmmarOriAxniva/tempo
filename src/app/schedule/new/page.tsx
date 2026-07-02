import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth-helpers';
import { BottomNav, AppHeader } from '@/components/layout/bottom-nav';
import { ScheduleForm } from '@/components/schedule/schedule-form';

export default async function NewSchedulePage() {
  const session = await getSession();
  if (!session?.user?.id) redirect('/login');

  return (
    <div className="min-h-screen pb-24">
      <AppHeader title="Tambah Jadwal" subtitle="Atur lock & prioritas untuk AI" />
      <div className="px-5">
        <ScheduleForm />
      </div>
      <BottomNav />
    </div>
  );
}
