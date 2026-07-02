'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { AppHeader } from '@/components/layout/bottom-nav';
import { Eye, EyeOff, Loader2, Shield } from 'lucide-react';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [token, setToken] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [show, setShow] = useState(false);
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const valid = useMemo(() => {
    return token.length > 0 && newPassword.length >= 8 && newPassword === confirm;
  }, [token.length, newPassword, confirm]);

  useEffect(() => {
    const parsed = new URLSearchParams(window.location.search).get('token') ?? '';
    setToken(parsed);
  }, []);

  useEffect(() => {
    if (!token) {
      setErrorMsg('Token reset password tidak ditemukan.');
    }
  }, [token]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setMessage(null);

    if (!token) {
      setErrorMsg('Token tidak valid.');
      return;
    }
    if (newPassword.length < 8) {
      setErrorMsg('Password baru minimal 8 karakter.');
      return;
    }
    if (newPassword !== confirm) {
      setErrorMsg('Konfirmasi password tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error ?? 'Gagal mengubah password.');
        return;
      }
      setMessage(data.message ?? 'Password berhasil diubah.');
      setTimeout(() => router.push('/login'), 1200);
    } catch {
      setErrorMsg('Terjadi kesalahan jaringan. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pb-10">
      <AppHeader title="Reset Password" subtitle="Kamu hampir sampai." />

      <div className="px-5 mt-4">
        <Card className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-tempo-lavender/20 text-tempo-lavender">
              <Shield size={18} />
            </div>
            <div>
              <CardTitle className="text-base">Buat password baru</CardTitle>
              <CardDescription>Gunakan password yang mudah kamu ingat tapi sulit ditebak.</CardDescription>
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
              <Label htmlFor="newPassword">Password Baru</Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={show ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-tempo-dusk/60"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm">Konfirmasi Password</Label>
              <Input
                id="confirm"
                type={show ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Ulangi password baru"
                autoComplete="new-password"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading || !valid}>
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Mengubah...
                </span>
              ) : (
                'Ubah Password'
              )}
            </Button>

            <Button variant="ghost" className="w-full" type="button" disabled={loading} onClick={() => router.push('/login')}>
              Kembali ke Login
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

