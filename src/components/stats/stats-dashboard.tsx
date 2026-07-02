'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, BarChart, Bar } from 'recharts';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';

interface StatsData {
  balance: { productivePct: number; socialPct: number; restPct: number; otherPct: number };
  avgEnergy: number;
  categoryFrequency: Record<string, number>;
  energyTrend: Array<{ date: string; energy: number; mood?: number | null }>;
  burnoutWarnings: Array<{ id: string; severity: string; title: string; message: string; createdAt: string }>;
  totalActivities: number;
  completedActivities: number;
}

const BALANCE_COLORS = ['#90CAF9', '#FFAB91', '#80CBC4', '#B39DDB'];

const categoryLabels: Record<string, string> = {
  ACADEMIC: 'Akademik',
  SOCIAL: 'Sosial',
  WORK: 'Kerja',
  EXTRACURRICULAR: 'UKM',
  REST: 'Istirahat',
  PERSONAL: 'Personal',
  OTHER: 'Lainnya',
};

export function StatsDashboard({ data }: { data: StatsData }) {
  const balanceData = [
    { name: 'Produktif', value: data.balance.productivePct },
    { name: 'Sosial', value: data.balance.socialPct },
    { name: 'Istirahat', value: data.balance.restPct },
    { name: 'Lainnya', value: data.balance.otherPct },
  ].filter((d) => d.value > 0);

  const categoryData = Object.entries(data.categoryFrequency).map(([key, val]) => ({
    name: categoryLabels[key] ?? key,
    count: val,
  }));

  const severityColor: Record<string, string> = {
    LOW: 'bg-tempo-sage/30 text-tempo-sage',
    MEDIUM: 'bg-tempo-warning/30 text-tempo-warning',
    HIGH: 'bg-tempo-coral/30 text-tempo-coral',
    CRITICAL: 'bg-tempo-danger/30 text-tempo-danger',
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <Card className="text-center">
          <p className="text-2xl font-bold text-tempo-lavender">{data.avgEnergy}</p>
          <CardDescription>Rata-rata Energi</CardDescription>
        </Card>
        <Card className="text-center">
          <p className="text-2xl font-bold text-tempo-mint">
            {data.totalActivities > 0
              ? Math.round((data.completedActivities / data.totalActivities) * 100)
              : 0}%
          </p>
          <CardDescription>Completion Rate</CardDescription>
        </Card>
      </div>

      {balanceData.length > 0 && (
        <Card>
          <CardTitle>Komposisi Waktu</CardTitle>
          <div className="h-48 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={balanceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  dataKey="value"
                  label={({ name, value }) => `${name} ${value}%`}
                >
                  {balanceData.map((_, i) => (
                    <Cell key={i} fill={BALANCE_COLORS[i % BALANCE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {data.energyTrend.length > 0 && (
        <Card>
          <CardTitle>Tren Energi</CardTitle>
          <div className="h-48 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.energyTrend}>
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis domain={[1, 5]} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line type="monotone" dataKey="energy" stroke="#B39DDB" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {categoryData.length > 0 && (
        <Card>
          <CardTitle>Frekuensi Aktivitas</CardTitle>
          <div className="h-48 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#80CBC4" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {data.burnoutWarnings.length > 0 && (
        <Card>
          <CardTitle>Riwayat Peringatan Burnout</CardTitle>
          <div className="space-y-2 mt-3">
            {data.burnoutWarnings.map((w) => (
              <div key={w.id} className="rounded-xl bg-tempo-sand/40 p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${severityColor[w.severity] ?? ''}`}>
                    {w.severity}
                  </span>
                  <span className="text-xs text-tempo-dusk/50">
                    {new Date(w.createdAt).toLocaleDateString('id-ID')}
                  </span>
                </div>
                <p className="text-sm text-tempo-night">{w.title}</p>
                <p className="text-xs text-tempo-dusk/70 mt-1 line-clamp-2">{w.message}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
