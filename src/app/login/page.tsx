'use client';

import { signIn, useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState, Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Sparkles, Loader2, Eye, EyeOff, AlertTriangle, LockKeyhole, LogIn } from 'lucide-react';

function LoginContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState<string | null>(null);
  const [demoEmail, setDemoEmail] = useState('demo@tempo.app');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const callbackUrl = searchParams.get('callbackUrl') ?? '/dashboard';
  const authError = searchParams.get('error');

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const identifierValidation = useMemo(() => {
    const v = identifier.trim();
    if (!v) return 'Masukkan email atau username.';
    if (v.includes('@')) {
      // Simple email validation
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      if (!emailOk) return 'Format email tidak valid.';
    } else {
      if (v.length < 3) return 'Username minimal 3 karakter.';
    }
    return null;
  }, [identifier]);

  const passwordValidation = useMemo(() => {
    if (!password) return 'Masukkan password.';
    if (password.length < 8) return 'Password minimal 8 karakter.';
    return null;
  }, [password]);

  // Auto-redirect jika sudah login
  useEffect(() => {
    if (status !== 'authenticated' || !session?.user) return;

    const destination = session.user.onboardingDone ? callbackUrl : '/onboarding';
    router.replace(destination);
  }, [status, session, router, callbackUrl]);

  useEffect(() => {
    if (authError) {
      const messages: Record<string, string> = {
        OAuthSignin: 'Gagal memulai login Google. Periksa GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET di .env',
        OAuthCallback: 'Gagal callback dari Google. Pastikan redirect URI: http://localhost:3000/api/auth/callback/google',
        OAuthAccountNotLinked: 'Email sudah terdaftar dengan metode login lain.',
        Configuration: 'Konfigurasi auth belum lengkap. Periksa file .env',
        AccessDenied: 'Akses ditolak.',
        default: 'Login gagal. Coba lagi.',
      };
      setErrorMsg(messages[authError] ?? messages.default);
    }
  }, [authError]);

  const handleGoogleSignIn = async () => {
    setLoading('google');
    setErrorMsg(null);
    try {
      await signIn('google', { callbackUrl, redirect: true });
    } catch {
      setErrorMsg('Gagal login dengan Google.');
      setLoading(null);
    }
  };

  const handleCredentialsSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (identifierValidation) {
      setErrorMsg(identifierValidation);
      return;
    }
    if (passwordValidation) {
      setErrorMsg(passwordValidation);
      return;
    }

    setLoading('credentials');
    try {
      const res = await signIn('credentials', {
        identifier: identifier.trim(),
        password,
        redirect: false,
        callbackUrl,
      });

      if (!res) {
        setErrorMsg('Login gagal. Coba lagi.');
        return;
      }

      if (res.error) {
        if (res.error === 'CredentialsSignin') {
          setErrorMsg('Email/username atau password tidak cocok. Coba lagi.');
          return;
        }
        setErrorMsg('Login gagal. Coba lagi.');
        return;
      }

      // Session akan ter-update dan useEffect auto-redirect akan berjalan.
      router.refresh();
    } catch {
      setErrorMsg('Terjadi kesalahan. Coba lagi.');
    } finally {
      setLoading(null);
    }
  };

  const handleDemoSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading('demo');
    setErrorMsg(null);

    const result = await signIn('demo', {
      email: demoEmail,
      redirect: false,
      callbackUrl,
    });

    setLoading(null);

    if (result?.error) {
      setErrorMsg('Login demo gagal. Pastikan database sudah running (docker compose up -d && npm run db:push).');
      return;
    }

    if (result?.ok) {
      router.replace(callbackUrl);
      router.refresh();
    }
  };

  if (status === 'loading' || status === 'authenticated') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-tempo-cream to-tempo-lavender/10">
        <Loader2 className="h-8 w-8 animate-spin text-tempo-lavender" />
        <p className="text-sm text-tempo-dusk/60 mt-4">Mengalihkan ke dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-tempo-cream via-tempo-sand/50 to-tempo-lavender/10 px-6 py-10">
      <div className="max-w-sm mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-tempo-lavender to-tempo-mint shadow-soft mb-4">
            <Sparkles size={36} className="text-white" />
          </div>
          <h1 className="font-display text-3xl font-bold text-tempo-night">Tempo</h1>
          <p className="text-tempo-dusk/60 mt-2">Atur energi, bukan hanya jadwal.</p>
        </div>

        {errorMsg && (
          <div className="rounded-tempo bg-tempo-coral/10 border border-tempo-coral/30 px-4 py-3 mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-tempo-coral" />
              <p className="text-sm text-tempo-coral">{errorMsg}</p>
            </div>
          </div>
        )}

        <Card className="space-y-4">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <LogIn size={18} className="text-tempo-lavender" />
              Masuk ke Tempo
            </CardTitle>
            <CardDescription>Masuk dengan email/username dan password, atau gunakan Google.</CardDescription>
          </div>

          <form onSubmit={handleCredentialsSignIn} className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="identifier">Email atau Username</Label>
              <Input
                id="identifier"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="contoh: kamu@kampus.ac.id / username"
                autoComplete="username"
                disabled={loading !== null}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  autoComplete="current-password"
                  disabled={loading !== null}
                  className="pr-12"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-tempo-dusk/60"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  disabled={loading !== null}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                className="text-xs font-medium text-tempo-lavender"
                onClick={() => router.push(`/forgot-password?from=${encodeURIComponent('login')}`)}
                disabled={loading !== null}
              >
                Lupa Password?
              </button>
              <div className="text-xs text-tempo-dusk/50">
                Minimal 8 karakter
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading !== null}>
              {loading === 'credentials' ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memproses...
                </span>
              ) : (
                'Masuk'
              )}
            </Button>
          </form>

          <div className="flex items-center gap-3 pt-2">
            <div className="flex-1 h-px bg-tempo-sand" />
            <span className="text-xs text-tempo-dusk/40">atau</span>
            <div className="flex-1 h-px bg-tempo-sand" />
          </div>

          <Button
            size="lg"
            className="w-full"
            onClick={handleGoogleSignIn}
            disabled={loading !== null}
          >
            {loading === 'google' ? 'Menghubungkan Google...' : 'Masuk dengan Google'}
          </Button>

          {/* Opsional untuk development: demo tanpa password */}
          <div className="pt-2">
            <div className="text-xs text-tempo-dusk/50 mb-2 flex items-center gap-2">
              <LockKeyhole size={14} />
              Demo (opsional, tanpa password)
            </div>
            <form onSubmit={handleDemoSignIn} className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="demo-email">Email Demo</Label>
                <Input
                  id="demo-email"
                  type="email"
                  value={demoEmail}
                  onChange={(e) => setDemoEmail(e.target.value)}
                  placeholder="demo@tempo.app"
                  disabled={loading !== null}
                  autoComplete="email"
                />
              </div>
              <Button
                type="submit"
                variant="secondary"
                className="w-full"
                disabled={loading !== null}
              >
                {loading === 'demo' ? 'Masuk...' : 'Masuk Demo'}
              </Button>
            </form>
          </div>
        </Card>

        <p className="text-xs text-tempo-dusk/40 mt-6 text-center">
          Dengan masuk, kamu setuju dengan kebijakan privasi Tempo. Data energi dan jadwalmu aman dan privat.
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-tempo-lavender" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
