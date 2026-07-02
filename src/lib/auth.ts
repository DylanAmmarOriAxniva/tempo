import { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from './prisma';
import { verifyPassword } from './password';

async function loadUserClaims(userId: string) {
  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    include: { subscription: true },
  });
  return {
    onboardingDone: dbUser?.onboardingDone ?? false,
    tier: dbUser?.subscription?.tier ?? 'FREE',
  };
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as NextAuthOptions['adapter'],
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
      authorization: {
        params: {
          scope: 'openid email profile https://www.googleapis.com/auth/calendar.readonly',
          prompt: 'consent',
          access_type: 'offline',
          response_type: 'code',
        },
      },
    }),
    // Login username/email + password
    CredentialsProvider({
      id: 'credentials',
      name: 'Email & Password',
      credentials: {
        identifier: { label: 'Email atau Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const identifier = (credentials?.identifier ?? '').trim();
        const password = credentials?.password ?? '';

        if (!identifier || !password) return null;

        const user = await prisma.user.findFirst({
          where: {
            OR: [{ email: identifier }, { username: identifier }],
          },
          include: { subscription: true },
        });

        if (!user || !user.passwordHash) return null;

        const ok = verifyPassword(password, user.passwordHash);
        if (!ok) return null;

        // Pastikan subscription ada
        await prisma.subscription.upsert({
          where: { userId: user.id },
          create: { userId: user.id, tier: 'FREE' },
          update: {},
        });

        return user;
      },
    }),

    // Dev/demo login — hanya untuk development (tanpa password)
    CredentialsProvider({
      id: 'demo',
      name: 'Demo Login',
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'demo@tempo.app' },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim() || 'demo@tempo.app';
        let user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
          user = await prisma.user.create({
            data: {
              email,
              name: 'Demo Mahasiswa',
              onboardingDone: false,
            },
          });
          await prisma.subscription.create({
            data: { userId: user.id, tier: 'FREE' },
          });
        }

        return user;
      },
    }),
  ],
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        const claims = await loadUserClaims(user.id);
        token.onboardingDone = claims.onboardingDone;
        token.tier = claims.tier;
      }

      if (trigger === 'update' && token.id) {
        const claims = await loadUserClaims(token.id as string);
        token.onboardingDone = claims.onboardingDone;
        token.tier = claims.tier;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.onboardingDone = token.onboardingDone as boolean;
        session.user.tier = token.tier as string;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Redirect aman setelah login OAuth
      if (url.startsWith('/')) return `${baseUrl}${url}`;
      try {
        const target = new URL(url);
        if (target.origin === baseUrl) return url;
      } catch {
        // ignore invalid URL
      }
      return `${baseUrl}/dashboard`;
    },
    async signIn({ user, account }) {
      // Buat subscription otomatis untuk user Google baru
      if (account?.provider === 'google' && user.id) {
        await prisma.subscription.upsert({
          where: { userId: user.id },
          create: { userId: user.id, tier: 'FREE' },
          update: {},
        });
      }
      return true;
    },
  },
  events: {
    async createUser({ user }) {
      await prisma.subscription.upsert({
        where: { userId: user.id },
        create: { userId: user.id, tier: 'FREE' },
        update: {},
      });
    },
  },
  debug: process.env.NODE_ENV === 'development',
};
