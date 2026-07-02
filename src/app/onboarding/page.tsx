'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/switch';
import { Input, Label } from '@/components/ui/input';
import { Card, CardTitle } from '@/components/ui/card';
import { AppHeader } from '@/components/layout/bottom-nav';

const ACTIVITY_TYPES = [
  { value: 'ACADEMIC', label: 'Akademik' },
  { value: 'SOCIAL', label: 'Sosial' },
  { value: 'WORK', label: 'Kerja Part-time' },
  { value: 'EXTRACURRICULAR', label: 'UKM' },
  { value: 'REST', label: 'Istirahat' },
  { value: 'PERSONAL', label: 'Personal' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { update } = useSession();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    sleepStart: '22:30',
    sleepEnd: '06:30',
    socialPreference: 3,
    goals: [''],
    activityTypes: [] as string[],
  });

  const toggleActivity = (val: string) => {
    setForm((prev) => ({
      ...prev,
      activityTypes: prev.activityTypes.includes(val)
        ? prev.activityTypes.filter((t) => t !== val)
        : [...prev.activityTypes, val],
    }));
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          goals: form.goals.filter(Boolean),
        }),
      });
      if (!res.ok) throw new Error('Gagal menyimpan');

      // Refresh JWT session agar onboardingDone = true
      await update({ onboardingDone: true });

      router.replace('/dashboard');
      router.refresh();
    } catch {
      alert('Gagal menyimpan onboarding');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    <div key="sleep" className="space-y-5">
      <CardTitle>Kapan kamu biasanya tidur?</CardTitle>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label>Tidur</Label>
          <Input type="time" value={form.sleepStart} onChange={(e) => setForm({ ...form, sleepStart: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label>Bangun</Label>
          <Input type="time" value={form.sleepEnd} onChange={(e) => setForm({ ...form, sleepEnd: e.target.value })} />
        </div>
      </div>
    </div>,
    <div key="social" className="space-y-5">
      <CardTitle>Seberapa sosial kamu?</CardTitle>
      <Slider label="Preferensi sosial" value={form.socialPreference} onChange={(v) => setForm({ ...form, socialPreference: v })} />
      <p className="text-xs text-tempo-dusk/50">1 = introvert · 5 = sangat sosial</p>
    </div>,
    <div key="activities" className="space-y-5">
      <CardTitle>Aktivitas apa saja yang kamu lakukan?</CardTitle>
      <div className="grid grid-cols-2 gap-2">
        {ACTIVITY_TYPES.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => toggleActivity(value)}
            className={`rounded-tempo p-3 text-sm font-medium transition-all ${
              form.activityTypes.includes(value)
                ? 'bg-tempo-lavender text-white shadow-soft'
                : 'bg-white text-tempo-dusk shadow-card'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>,
    <div key="goals" className="space-y-5">
      <CardTitle>Apa goals kamu bulan ini?</CardTitle>
      {form.goals.map((goal, i) => (
        <Input
          key={i}
          placeholder={`Goal ${i + 1}`}
          value={goal}
          onChange={(e) => {
            const newGoals = [...form.goals];
            newGoals[i] = e.target.value;
            setForm({ ...form, goals: newGoals });
          }}
        />
      ))}
      <Button variant="ghost" size="sm" onClick={() => setForm({ ...form, goals: [...form.goals, ''] })}>
        + Tambah goal
      </Button>
    </div>,
  ];

  return (
    <div className="min-h-screen px-5 pt-8 pb-12">
      <AppHeader title="Kenalan yuk!" subtitle={`Langkah ${step + 1} dari ${steps.length}`} />

      <div className="mt-4 mb-8">
        <div className="h-2 rounded-full bg-tempo-sand">
          <div
            className="h-2 rounded-full bg-tempo-lavender transition-all"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>

      <Card className="mb-8">{steps[step]}</Card>

      <div className="flex gap-3">
        {step > 0 && (
          <Button variant="secondary" onClick={() => setStep(step - 1)} className="flex-1">
            Kembali
          </Button>
        )}
        {step < steps.length - 1 ? (
          <Button onClick={() => setStep(step + 1)} className="flex-1">
            Lanjut
          </Button>
        ) : (
          <Button onClick={handleFinish} disabled={loading} className="flex-1">
            {loading ? 'Menyimpan...' : 'Mulai Tempo ✨'}
          </Button>
        )}
      </div>
    </div>
  );
}
