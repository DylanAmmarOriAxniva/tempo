'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/switch';
import { Zap } from 'lucide-react';

interface EnergyRatingProps {
  activityId: string;
  activityTitle: string;
  onComplete?: () => void;
}

export function EnergyRating({ activityId, activityTitle, onComplete }: EnergyRatingProps) {
  const [energyBefore, setEnergyBefore] = useState(3);
  const [energyAfter, setEnergyAfter] = useState(3);
  const [mood, setMood] = useState(3);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/energy-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activityId, energyBefore, energyAfter, mood }),
      });
      if (!res.ok) throw new Error('Gagal menyimpan');
      setDone(true);
      onComplete?.();
    } catch {
      alert('Gagal menyimpan rating energi');
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <Card variant="accent" className="text-center py-6">
        <p className="text-sm text-tempo-dusk">Terima kasih! Data energi kamu membantu AI belajar polamu ✨</p>
      </Card>
    );
  }

  return (
    <Card className="space-y-4">
      <div className="flex items-center gap-2">
        <Zap size={18} className="text-tempo-warning" />
        <CardTitle>Rating Energi — {activityTitle}</CardTitle>
      </div>
      <Slider label="Energi sebelum aktivitas" value={energyBefore} onChange={setEnergyBefore} />
      <Slider label="Energi setelah aktivitas" value={energyAfter} onChange={setEnergyAfter} />
      <Slider label="Mood" value={mood} onChange={setMood} />
      <Button onClick={handleSubmit} disabled={loading} className="w-full" variant="coral">
        {loading ? 'Menyimpan...' : 'Simpan Feedback'}
      </Button>
    </Card>
  );
}
