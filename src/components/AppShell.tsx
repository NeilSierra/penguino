'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Home,
  Settings,
  Upload,
  User,
} from 'lucide-react';
import type { QuizAttempt, UserStats } from '@/types/quiz';
import { APP_VERSION } from '@/lib/version';
import { SoundToggle } from './SoundToggle';
import { ThemeToggle } from './ThemeToggle';
import { useTheme } from './ThemeContext';
import { useSound } from './SoundContext';
import { useSidebar } from './SidebarContext';
import { useAuth } from './AuthContext';
import { playClick } from '@/lib/soundEffects';

const AccountModal = dynamic(
  () => import('./AccountModal').then((m) => m.AccountModal),
  { ssr: false }
);
const PatchNotesModal = dynamic(
  () => import('./PatchNotesModal').then((m) => m.PatchNotesModal),
  { ssr: false }
);

interface AppShellProps {
  children: React.ReactNode;
  stats: UserStats;
  recentAttempts: QuizAttempt[];
  onOpenImporter?: () => void;
}

export function AppShell({
  children,
  stats,
  recentAttempts,
  onOpenImporter,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { toggleTheme } = useTheme();
  const { toggleMute } = useSound();
  const { leftCollapsed, toggleLeft } = useSidebar();
  const { user, username } = useAuth();
  const [showPatchNotes, setShowPatchNotes] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const routeMap: Record<string, string> = {
        '1': '/',
        '2': '/import',
        '3': '/library',
        '4': '/settings',
        '5': '/help',
      };

      if (routeMap[e.key]) {
        e.preventDefault();
        playClick();
        router.push(routeMap[e.key]);
      } else if (e.key === '[') {
        e.preventDefault();
        playClick();
        toggleLeft();
      } else if (e.key.toLowerCase() === 'd') {
        e.preventDefault();
        toggleTheme();
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        toggleMute();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router, toggleLeft, toggleMute, toggleTheme]);

  const navItems = [
    {
      href: '/',
      label: 'Home',
      icon: Home,
      active: pathname === '/',
    },
    {
      href: '/import',
      label: 'Import',
      icon: Upload,
      active: pathname === '/import' || pathname === '/prompt',
    },
    {
      href: '/library',
      label: 'Library',
      icon: BookOpen,
      active: pathname === '/library',
    },
    {
      href: '/settings',
      label: 'Settings',
      icon: Settings,
      active: pathname === '/settings',
    },
    {
      href: '/help',
      label: 'Help',
      icon: HelpCircle,
      active: pathname === '/help',
    },
  ];

  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--duo-snow)]">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b-2 border-[#E5E5E5] bg-white px-3 py-2.5 dark:border-[#2B3F49] dark:bg-[#131F24] sm:px-4 lg:hidden">
        <div className="flex min-w-0 items-center gap-2">
          <Link href="/" className="flex min-w-0 items-center gap-2" onClick={() => playClick()}>
            <img
              src="/images/penguino-logo.png"
              alt="Penguino"
              width={36}
              height={36}
              decoding="async"
              className="h-8 w-8 shrink-0 rounded-lg object-contain sm:h-9 sm:w-9"
            />
            <span className="truncate font-display text-lg font-bold tracking-tight text-[#E07B00] dark:text-[#FF9428] sm:text-2xl">
              penguino
            </span>
          </Link>
          <button
            type="button"
            onClick={() => {
              playClick();
              setShowPatchNotes(true);
            }}
            title="View Patch Notes"
            className="hidden shrink-0 rounded-full border border-[#E5E5E5] bg-[#F7F7F7] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#777777] hover:border-[#84D8FF] hover:text-[#1899D6] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:hover:border-[#1CB0F6] dark:hover:text-[#84D8FF] sm:inline-flex"
          >
            {APP_VERSION}
          </button>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              playClick();
              setShowAccountModal(true);
            }}
            aria-label="Account"
            title={username ?? user?.email ?? 'Account'}
            className="tactile-btn relative flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white text-[#3F5783] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#84D8FF] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740] sm:h-10 sm:w-10"
          >
            <User className="h-5 w-5" strokeWidth={2.5} />
            {user && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#58CC02]" />
            )}
          </button>
          <ThemeToggle compact className="w-11 px-0 sm:w-10" />
          <SoundToggle compact className="w-11 px-0 sm:w-10" />
        </div>
      </header>

      {/* Desktop 3-Column Layout */}
      <div className="flex min-h-screen w-full flex-col lg:flex-row">
        {/* Left Navigation Rail (foldable: 240px <-> 80px) */}
        <aside
          className={`hidden transition-[width] duration-200 ease-out lg:sticky lg:top-0 lg:flex lg:h-screen lg:shrink-0 lg:flex-col lg:justify-between lg:border-r-2 lg:border-[#E5E5E5] lg:bg-white dark:lg:border-[#2B3F49] dark:lg:bg-[#131F24] ${
            leftCollapsed ? 'lg:w-[80px] lg:px-3 lg:py-5' : 'lg:w-[240px] lg:p-5'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              playClick();
              toggleLeft();
            }}
            aria-label={leftCollapsed ? 'Expand left sidebar' : 'Collapse left sidebar'}
            title={leftCollapsed ? 'Expand sidebar ([)' : 'Collapse sidebar ([)'}
            className="absolute left-full top-6 z-20 flex h-8 w-8 items-center justify-center rounded-r-xl border-2 border-l-0 border-[#E5E5E5] bg-white text-[#777777] shadow-sm transition-colors hover:border-[#84D8FF] hover:text-[#1899D6] dark:border-[#2B3F49] dark:bg-[#131F24] dark:text-[#9BB0BC] dark:hover:border-[#1CB0F6] dark:hover:text-[#84D8FF]"
          >
            {leftCollapsed ? (
              <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
            ) : (
              <ChevronLeft className="h-4 w-4" strokeWidth={2.5} />
            )}
          </button>

          <div className="space-y-6">
            <div
              className={`flex items-center ${
                leftCollapsed ? 'justify-center' : 'px-1 pt-1'
              }`}
            >
              <Link
                href="/"
                onClick={() => playClick()}
                title="Penguino"
                className="flex min-w-0 items-center gap-3"
              >
                <img
                  src="/images/penguino-logo.png"
                  alt="Penguino Mascot"
                  width={40}
                  height={40}
                  decoding="async"
                  className="h-10 w-10 shrink-0 rounded-lg object-contain"
                />
                {!leftCollapsed && (
                  <span className="truncate font-display text-2xl font-bold tracking-tight text-[#E07B00] dark:text-[#FF9428]">
                    penguino
                  </span>
                )}
              </Link>
            </div>

            <nav className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.label}
                    onClick={() => playClick()}
                    className={`flex items-center rounded-xl border-2 text-sm font-extrabold uppercase tracking-[0.05em] transition-colors ${
                      leftCollapsed ? 'justify-center px-2 py-3' : 'gap-3 px-4 py-3'
                    } ${
                      item.active
                        ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] dark:border-[#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF]'
                        : 'border-transparent text-[#777777] hover:bg-[#F7F7F7] hover:text-[#4B4B4B] dark:text-[#9BB0BC] dark:hover:bg-[#1C2C33] dark:hover:text-[#F1F5F9]'
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" strokeWidth={2.5} />
                    {!leftCollapsed && <span>{item.label}</span>}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                playClick();
                setShowAccountModal(true);
              }}
              title={username ?? user?.email ?? 'Account'}
              className={`tactile-btn relative flex h-10 items-center justify-center gap-2 rounded-xl border-2 border-[#E5E5E5] bg-white text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740] ${
                leftCollapsed ? 'mx-auto w-12 px-0' : 'w-full px-3'
              }`}
            >
              <User className="h-4 w-4 shrink-0 text-[#3F5783] dark:text-[#84D8FF]" strokeWidth={2.5} />
              {!leftCollapsed && (
                <span className="truncate">{user ? username ?? 'Account' : 'Account'}</span>
              )}
              {user && (
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#58CC02]" />
              )}
            </button>

            <div
              className={
                leftCollapsed
                  ? 'flex flex-col items-center gap-2'
                  : 'grid grid-cols-3 gap-2'
              }
            >
            <ThemeToggle
              compact
              className={leftCollapsed ? 'w-12 px-0' : 'w-full px-0'}
            />
            <SoundToggle
              compact
              className={leftCollapsed ? 'w-12 px-0' : 'w-full px-0'}
            />
            <button
              type="button"
              onClick={() => {
                playClick();
                setShowPatchNotes(true);
              }}
              title="View Patch Notes"
              className={`tactile-btn flex h-10 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white text-xs font-extrabold uppercase tracking-[0.03em] text-[#777777] shadow-[0_3px_0_#E5E5E5] hover:border-[#84D8FF] hover:bg-[#DDF4FF] hover:text-[#1899D6] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_3px_0_#2B3F49] dark:hover:border-[#1CB0F6] dark:hover:bg-[#163447] dark:hover:text-[#84D8FF] ${
                leftCollapsed ? 'w-12 px-0' : 'w-full px-0'
              }`}
            >
              {APP_VERSION}
            </button>
            </div>
          </div>
        </aside>

        {/* Center Content Canvas */}
        <main
          style={{ scrollbarGutter: 'stable' }}
          className="min-w-0 flex-1 px-3 py-5 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-12"
        >
          <div className="mx-auto w-full max-w-[680px]">{children}</div>
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-5 border-t-2 border-[#E5E5E5] bg-white px-1 py-1.5 dark:border-[#2B3F49] dark:bg-[#131F24] lg:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => playClick()}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-extrabold uppercase sm:text-[11px] ${
                item.active
                  ? 'text-[#1899D6] dark:text-[#84D8FF]'
                  : 'text-[#777777] dark:text-[#9BB0BC]'
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={2.5} />
              <span className="whitespace-nowrap truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {showPatchNotes && (
        <PatchNotesModal onClose={() => setShowPatchNotes(false)} />
      )}
      {showAccountModal && (
        <AccountModal onClose={() => setShowAccountModal(false)} />
      )}
    </div>
  );
}
