'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import { Brain, Scale, AlertTriangle, Sparkles } from 'lucide-react';

interface AIActionsProps {
  tier: string;
}

export function AIActions({ tier }: AIActionsProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [result, setResult] = useState<{ type: string; content: string } | null>(null);

  const runAI = async (type: string, category?: string) => {
    setLoading(type);
    setResult(null);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, category }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Gagal');
      setResult({
        type,
        content: data.content ?? data.message ?? data.aiSummary ?? JSON.stringify(data),
      });
    } catch (err) {
      setResult({
        type,
        content: err instanceof Error ? err.message : 'Terjadi kesalahan',
      });
    } finally {
      setLoading(null);
    }
  };

  const actions = [
    {
      id: 'energy-planner',
      icon: Brain,
      title: 'Energy Planner',
      desc: 'Saran slot waktu terbaik',
      color: 'text-tempo-sky',
      category: 'ACADEMIC',
    },
    {
      id: 'balance-checker',
      icon: Scale,
      title: 'Balance Checker',
      desc: 'Analisis keseimbangan mingguan',
      color: 'text-tempo-sage',
      premium: true,
    },
    {
      id: 'burnout-detector',
      icon: AlertTriangle,
      title: 'Burnout Warning',
      desc: 'Deteksi risiko burnout',
      color: 'text-tempo-coral',
      premium: true,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles size={18} className="text-tempo-lavender" />
        <h2 className="font-display font-semibold text-tempo-night">Asisten AI</h2>
      </div>

      <div className="grid gap-3">
        {actions.map(({ id, icon: Icon, title, desc, color, category, premium }) => (
          <Card key={id} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl bg-tempo-sand/60 ${color}`}>
                <Icon size={20} />
              </div>
              <div>
                <CardTitle className="text-base">{title}</CardTitle>
                <CardDescription>{desc}</CardDescription>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              disabled={loading === id || (premium && tier === 'FREE')}
              onClick={() => runAI(id, category)}
            >
              {loading === id ? '...' : premium && tier === 'FREE' ? 'Premium' : 'Jalankan'}
            </Button>
          </Card>
        ))}
      </div>

      {result && (
        <Card variant="accent">
          <CardTitle className="text-base mb-2">
            {actions.find((a) => a.id === result.type)?.title ?? 'Hasil AI'}
          </CardTitle>
          <p className="text-sm text-tempo-dusk leading-relaxed whitespace-pre-wrap">{result.content}</p>
        </Card>
      )}
    </div>
  );
}
