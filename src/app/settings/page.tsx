'use client';

import { signOut, useSession } from 'next-auth/react';
import { BottomNav, AppHeader } from '@/components/layout/bottom-nav';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Crown, Moon, Bell, Shield, LogOut } from 'lucide-react';

const TIERS = [
  { name: 'Free', price: 'Gratis', features: ['3 rekomendasi AI/minggu', 'Statistik 14 hari', 'Tracking energi'] },
  { name: 'Premium', price: 'Rp29.000/bln', features: ['10 rekomendasi AI/minggu', 'Balance Checker', 'Burnout Warning', 'Statistik 90 hari', 'Google Calendar sync'] },
  { name: 'Premium+', price: 'Rp49.000/bln', features: ['AI unlimited', 'GCal write sync', 'Statistik 1 tahun', 'Prioritas support'] },
];

export default function SettingsPage() {
  const { data: session } = useSession();
  const currentTier = session?.user?.tier ?? 'FREE';

  return (
    <div className="min-h-screen pb-24">
      <AppHeader title="Pengaturan" subtitle={session?.user?.email ?? ''} />

      <div className="px-5 space-y-6">
        <Card>
          <CardTitle className="text-base">Paket Langganan</CardTitle>
          <CardDescription>Tier saat ini: {currentTier}</CardDescription>
          <div className="space-y-3 mt-4">
            {TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`rounded-tempo p-4 border-2 ${
                  tier.name.toUpperCase().replace('+', '_PLUS') === currentTier ||
                  (tier.name === 'Free' && currentTier === 'FREE')
                    ? 'border-tempo-lavender bg-tempo-lavender/5'
                    : 'border-transparent bg-tempo-sand/40'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Crown size={16} className="text-tempo-warning" />
                    <span className="font-medium text-tempo-night">{tier.name}</span>
                  </div>
                  <span className="text-sm text-tempo-lavender font-medium">{tier.price}</span>
                </div>
                <ul className="space-y-1">
                  {tier.features.map((f) => (
                    <li key={f} className="text-xs text-tempo-dusk/60">✓ {f}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <CardTitle className="text-base">Preferensi</CardTitle>
          {[
            { icon: Moon, label: 'Jam Tidur', desc: 'Atur jadwal tidur' },
            { icon: Bell, label: 'Notifikasi', desc: 'Smart notification' },
            { icon: Shield, label: 'Privasi Data', desc: 'Export & hapus data' },
          ].map(({ icon: Icon, label, desc }) => (
            <button key={label} className="flex items-center gap-3 w-full text-left py-2">
              <Icon size={18} className="text-tempo-dusk/50" />
              <div>
                <p className="text-sm font-medium text-tempo-night">{label}</p>
                <p className="text-xs text-tempo-dusk/50">{desc}</p>
              </div>
            </button>
          ))}
        </Card>

        <Button variant="ghost" className="w-full text-tempo-danger" onClick={() => signOut({ callbackUrl: '/' })}>
          <LogOut size={16} className="mr-2" />
          Keluar
        </Button>
      </div>

      <BottomNav />
    </div>
  );
}
