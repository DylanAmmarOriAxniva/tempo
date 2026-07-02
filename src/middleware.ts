import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;

    // Sudah login tapi belum onboarding → arahkan ke onboarding
    if (token && !token.onboardingDone && pathname !== '/onboarding') {
      return NextResponse.redirect(new URL('/onboarding', req.url));
    }

    // Sudah onboarding → jangan tampilkan halaman onboarding lagi
    if (token?.onboardingDone && pathname === '/onboarding') {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    return NextResponse.next();
  },
  {
    pages: { signIn: '/login' },
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  },
);

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/calendar/:path*',
    '/schedule/:path*',
    '/stats/:path*',
    '/settings/:path*',
    '/onboarding/:path*',
  ],
};
