'use client';

import { useState } from 'react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { AppHeader } from '@/components/layout/bottom-nav';
import { Loader2, KeyRound } from 'lucide-react';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fromParam, setFromParam] = useState<string>('');

  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get('from') ?? '';
    setFromParam(v);
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setMessage(null);

    const trimmed = identifier.trim();
    if (trimmed.length < 3) {
      setErrorMsg('Masukkan email atau username yang valid.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: trimmed }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMsg(data.error?.message ?? 'Gagal mengirim instruksi reset password.');
        return;
      }

      setMessage(data.message ?? 'Instruksi reset password sudah diproses.');
    } catch {
      setErrorMsg('Terjadi kesalahan jaringan. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pb-10">
      <AppHeader title="Lupa Password" subtitle={fromParam ? `Dari: ${fromParam}` : undefined} />

      <div className="px-5 mt-4">
        <Card className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-tempo-lavender/20 text-tempo-lavender">
              <KeyRound size={18} />
            </div>
            <div>
              <CardTitle className="text-base">Atur ulang password</CardTitle>
              <CardDescription>
                Masukkan email atau username. Kami akan mengirim instruksi reset jika akun ditemukan.
              </CardDescription>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-tempo bg-tempo-coral/10 border border-tempo-coral/30 px-3 py-2">
              <p className="text-sm text-tempo-coral">{errorMsg}</p>
            </div>
          )}

          {message && (
            <div className="rounded-tempo bg-tempo-sage/20 border border-tempo-sage/30 px-3 py-2">
              <p className="text-sm text-tempo-night">{message}</p>
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="identifier">Email atau Username</Label>
              <Input
                id="identifier"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="contoh: kamu@kampus.ac.id / username"
                autoComplete="username"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memproses...
                </span>
              ) : (
                'Kirim Instruksi'
              )}
            </Button>

            <Button
              variant="ghost"
              className="w-full"
              type="button"
              disabled={loading}
              onClick={() => router.push('/login')}
            >
              Kembali ke Login
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

