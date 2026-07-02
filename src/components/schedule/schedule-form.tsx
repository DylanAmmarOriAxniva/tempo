'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { Switch, Slider } from '@/components/ui/switch';
import { Card } from '@/components/ui/card';
import { Lock, Unlock } from 'lucide-react';

const CATEGORIES = [
  { value: 'ACADEMIC', label: 'Akademik' },
  { value: 'SOCIAL', label: 'Sosial' },
  { value: 'WORK', label: 'Kerja Part-time' },
  { value: 'EXTRACURRICULAR', label: 'UKM' },
  { value: 'REST', label: 'Istirahat / Me-time' },
  { value: 'PERSONAL', label: 'Personal' },
  { value: 'OTHER', label: 'Lainnya' },
];

export function ScheduleForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [conflicts, setConflicts] = useState<Array<{ title: string; reason: string }>>([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'ACADEMIC',
    startTime: '',
    endTime: '',
    isLocked: false,
    priorityLevel: 3,
    location: '',
  });

  const update = (key: string, value: string | number | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setConflicts([]);

    try {
      const res = await fetch('/api/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          startTime: new Date(form.startTime).toISOString(),
          endTime: new Date(form.endTime).toISOString(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message ?? 'Gagal menyimpan');

      if (data.conflicts?.length > 0) {
        setConflicts(data.conflicts);
      } else {
        router.push('/calendar');
        router.refresh();
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="title">Judul Aktivitas</Label>
        <Input
          id="title"
          placeholder="Contoh: Kuliah Algoritma"
          value={form.title}
          onChange={(e) => update('title', e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Kategori</Label>
        <Select
          id="category"
          value={form.category}
          onChange={(e) => update('category', e.target.value)}
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="startTime">Mulai</Label>
          <Input
            id="startTime"
            type="datetime-local"
            value={form.startTime}
            onChange={(e) => update('startTime', e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="endTime">Selesai</Label>
          <Input
            id="endTime"
            type="datetime-local"
            value={form.endTime}
            onChange={(e) => update('endTime', e.target.value)}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="location">Lokasi (opsional)</Label>
        <Input
          id="location"
          placeholder="Ruang A101, Zoom, dll."
          value={form.location}
          onChange={(e) => update('location', e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Catatan (opsional)</Label>
        <Textarea
          id="description"
          placeholder="Detail tambahan..."
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
        />
      </div>

      <Card variant="soft" className="space-y-4">
        <Switch
          checked={form.isLocked}
          onCheckedChange={(v) => update('isLocked', v)}
          label={form.isLocked ? 'Jadwal Terkunci' : 'Jadwal Fleksibel'}
          description={
            form.isLocked
              ? 'Jadwal ini tidak bisa digeser oleh AI (contoh: jadwal kuliah)'
              : 'AI bisa menyesuaikan jadwal ini saat terjadi konflik'
          }
        />
        {form.isLocked ? (
          <div className="flex items-center gap-2 text-sm text-tempo-lavender">
            <Lock size={16} />
            <span>Constraint mutlak — prioritas maksimum</span>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 text-sm text-tempo-dusk/70">
              <Unlock size={16} />
              <span>Atur prioritas jika perlu digeser</span>
            </div>
            <Slider
              label="Prioritas"
              value={form.priorityLevel}
              onChange={(v) => update('priorityLevel', v)}
              min={1}
              max={5}
            />
            <p className="text-xs text-tempo-dusk/50">
              1 = paling mudah digeser · 5 = hampir tidak bisa digeser
            </p>
          </>
        )}
      </Card>

      {conflicts.length > 0 && (
        <Card variant="accent" className="space-y-2">
          <p className="text-sm font-medium text-tempo-night">⚠️ Konflik Jadwal Terdeteksi</p>
          {conflicts.map((c, i) => (
            <p key={i} className="text-xs text-tempo-dusk">{c.reason}</p>
          ))}
        </Card>
      )}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Menyimpan...' : 'Simpan Jadwal'}
      </Button>
    </form>
  );
}
