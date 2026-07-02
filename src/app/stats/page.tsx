'use client';

import { useEffect, useState } from 'react';
import { BottomNav, AppHeader } from '@/components/layout/bottom-nav';
import { StatsDashboard } from '@/components/stats/stats-dashboard';

interface StatsData {
  balance: { productivePct: number; socialPct: number; restPct: number; otherPct: number };
  avgEnergy: number;
  categoryFrequency: Record<string, number>;
  energyTrend: Array<{ date: string; energy: number; mood?: number | null }>;
  burnoutWarnings: Array<{ id: string; severity: string; title: string; message: string; createdAt: string }>;
  totalActivities: number;
  completedActivities: number;
}

export default function StatsPage() {
  const [data, setData] = useState<StatsData | null>(null);
  const [period, setPeriod] = useState<'week' | 'month'>('week');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/user?period=${period}`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [period]);

  return (
    <div className="min-h-screen pb-24">
      <AppHeader title="Statistik" subtitle="Pantau keseimbangan hidupmu" />

      <div className="px-5 mb-4">
        <div className="flex gap-2 bg-tempo-sand/60 rounded-tempo p-1">
          {(['week', 'month'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                period === p ? 'bg-white shadow-card text-tempo-lavender' : 'text-tempo-dusk/50'
              }`}
            >
              {p === 'week' ? 'Mingguan' : 'Bulanan'}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5">
        {loading ? (
          <p className="text-center text-tempo-dusk/50 py-12">Memuat statistik...</p>
        ) : data ? (
          <StatsDashboard data={data} />
        ) : (
          <p className="text-center text-tempo-dusk/50 py-12">Belum ada data</p>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
