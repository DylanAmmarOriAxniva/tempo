'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calendar, Home, BarChart3, Plus, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', icon: Home, label: 'Home' },
  { href: '/calendar', icon: Calendar, label: 'Kalender' },
  { href: '/schedule/new', icon: Plus, label: 'Tambah', accent: true },
  { href: '/stats', icon: BarChart3, label: 'Statistik' },
  { href: '/settings', icon: Settings, label: 'Pengaturan' },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-lg border-t border-tempo-sand safe-bottom">
      <div className="mx-auto flex max-w-lg items-center justify-around px-2 py-2">
        {navItems.map(({ href, icon: Icon, label, accent }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          if (accent) {
            return (
              <Link
                key={href}
                href={href}
                className="flex flex-col items-center -mt-5"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-tempo-lavender to-tempo-mint shadow-soft text-white">
                  <Icon size={24} />
                </div>
              </Link>
            );
          }
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors',
                active ? 'text-tempo-lavender' : 'text-tempo-dusk/50',
              )}
            >
              <Icon size={20} />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function AppHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="safe-top px-5 pt-6 pb-4">
      <h1 className="font-display text-2xl font-bold text-tempo-night">{title}</h1>
      {subtitle && <p className="text-sm text-tempo-dusk/70 mt-1">{subtitle}</p>}
    </header>
  );
}
