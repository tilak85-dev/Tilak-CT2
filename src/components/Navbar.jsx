import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Wallet,
  CalendarDays,
  GraduationCap,
  Trophy,
  Store,
  Sun,
  Moon,
  RotateCcw,
  Coins,
  Hash,
  Command,
} from 'lucide-react';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import { computeMemberBalance } from '../engine/skillSwapEngine';

const NAV_ITEMS = [
  { id: 'marketplace', label: 'Marketplace', icon: Store },
  { id: 'sessions', label: 'My Sessions', icon: CalendarDays },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
  { id: 'mentor', label: 'Mentor Desk', icon: GraduationCap },
  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
];

export default function Navbar({ activeTab, onChangeTab, onOpenCommandPalette }) {
  const members = useSkillSwapStore((s) => s.members);
  const ledger = useSkillSwapStore((s) => s.ledger);
  const bookings = useSkillSwapStore((s) => s.bookings);
  const activeMemberId = useSkillSwapStore((s) => s.activeMemberId);
  const theme = useSkillSwapStore((s) => s.theme);
  const lastCreditDelta = useSkillSwapStore((s) => s.lastCreditDelta);
  const setActiveMember = useSkillSwapStore((s) => s.setActiveMember);
  const toggleTheme = useSkillSwapStore((s) => s.toggleTheme);
  const resetDemoData = useSkillSwapStore((s) => s.resetDemoData);

  const [visibleDelta, setVisibleDelta] = useState(null);

  useEffect(() => {
    if (!lastCreditDelta || lastCreditDelta.memberId !== activeMemberId) {
      return undefined;
    }
    setVisibleDelta(lastCreditDelta);
    const timer = window.setTimeout(() => {
      setVisibleDelta(null);
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [lastCreditDelta, activeMemberId]);

  const activeBalance = computeMemberBalance(ledger, activeMemberId);
  const activeLearnerBookingsCount = bookings.filter(
    (b) => b.learnerId === activeMemberId && b.status === 'Booked'
  ).length;
  const incomingMentorBookedCount = bookings.filter(
    (b) => b.mentorId === activeMemberId && b.status === 'Booked'
  ).length;

  return (
    <header className="sticky top-0 z-40 border-b border-white/25 dark:border-white/[0.12] bg-white/45 dark:bg-[#070816]/55 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_8px_32px_rgba(15,23,42,0.08)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          {/* Left: Brand + Roll Number Pill */}
          <div className="flex items-center gap-3">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onChangeTab('marketplace')}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-indigo-500 to-cyan-500 text-white shadow-lg shadow-violet-500/35 ring-1 ring-white/30">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <span className="font-display text-lg font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-violet-700 to-cyan-700 dark:from-white dark:via-violet-200 dark:to-cyan-200 bg-clip-text text-transparent animate-gradient-text">
                  SkillSwap
                </span>
                <span className="hidden sm:block text-[11px] font-medium text-slate-600 dark:text-zinc-400 -mt-0.5">
                  Liquid Glass Exchange
                </span>
              </div>
            </motion.button>

            {/* Mandatory Roll Number Pill Badge */}
            <motion.div
              data-testid="nav-roll-number"
              whileHover={{ scale: 1.04 }}
              className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/45 bg-white/50 dark:bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-800 dark:text-violet-200 backdrop-blur-md shadow-sm"
            >
              <Hash className="h-3.5 w-3.5 text-violet-600 dark:text-violet-300" />
              <span>Roll No:</span>
              <span className="font-mono-tabular font-bold tracking-wide text-violet-950 dark:text-white">
                2601010044
              </span>
            </motion.div>
          </div>

          {/* Right: Quick Jump ⌘K + Demo Member Switcher + Live Balance + Theme + Reset */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onOpenCommandPalette}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/40 dark:border-white/15 bg-white/50 dark:bg-white/[0.06] px-2.5 py-2 text-xs font-semibold text-slate-800 dark:text-zinc-100 backdrop-blur-md hover:border-violet-400/60 transition shadow-sm"
              title="Open Quick Jump Command Palette (Cmd+K / Ctrl+K)"
            >
              <Command className="h-3.5 w-3.5 text-violet-500" />
              <span className="hidden sm:inline">Quick Jump</span>
              <kbd className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5 font-mono-tabular text-[10px] text-slate-600 dark:text-zinc-300">
                ⌘K
              </kbd>
            </motion.button>

            <div className="relative flex items-center gap-2 rounded-xl border border-white/40 dark:border-white/15 bg-white/50 dark:bg-white/[0.06] px-2.5 py-1.5 backdrop-blur-md shadow-sm">
              <label
                htmlFor="demo-member-switcher"
                className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-400 hidden md:inline"
              >
                Member
              </label>
              <select
                id="demo-member-switcher"
                aria-label="Demo Member Switcher"
                value={activeMemberId}
                onChange={(e) => setActiveMember(e.target.value)}
                className="bg-transparent text-xs sm:text-sm font-medium text-slate-900 dark:text-zinc-100 focus:outline-none cursor-pointer pr-1"
              >
                {members.map((m) => {
                  const bal = computeMemberBalance(ledger, m.id);
                  return (
                    <option
                      key={m.id}
                      value={m.id}
                      className="bg-white text-slate-900 dark:bg-slate-900 dark:text-zinc-100"
                    >
                      {m.name} ({bal} cr)
                    </option>
                  );
                })}
              </select>

              <div className="relative flex items-center">
                <div
                  data-testid="header-live-balance"
                  className="flex items-center gap-1 rounded-lg bg-cyan-500/20 border border-cyan-400/40 px-2 py-0.5 text-xs font-semibold text-cyan-800 dark:text-cyan-200 font-mono-tabular overflow-hidden backdrop-blur-sm"
                  title="Live computed credit balance"
                >
                  <Coins className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-300 shrink-0" />
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={`${activeMemberId}-${activeBalance}`}
                      initial={{ y: -8, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 8, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="inline-block"
                    >
                      {activeBalance} cr
                    </motion.span>
                  </AnimatePresence>
                </div>

                <AnimatePresence>
                  {visibleDelta && (
                    <motion.span
                      key={visibleDelta.id}
                      initial={{ opacity: 0, y: 6, scale: 0.85 }}
                      animate={{ opacity: 1, y: -22, scale: 1 }}
                      exit={{ opacity: 0, y: -34, scale: 0.9 }}
                      transition={{ duration: 0.35 }}
                      className={`pointer-events-none absolute right-0 top-0 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono-tabular text-[11px] font-bold shadow-lg backdrop-blur-md ${
                        visibleDelta.delta >= 0
                          ? 'border-emerald-400/50 bg-emerald-950/90 text-emerald-300'
                          : 'border-rose-400/50 bg-rose-950/90 text-rose-300'
                      }`}
                    >
                      {visibleDelta.delta >= 0
                        ? `+${visibleDelta.delta} cr`
                        : `${visibleDelta.delta} cr`}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.06, rotate: 12 }}
              whileTap={{ scale: 0.94 }}
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to Light Glass Mode' : 'Switch to Dark Glass Mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/40 dark:border-white/15 bg-white/50 dark:bg-white/[0.06] text-slate-800 dark:text-zinc-200 backdrop-blur-md hover:border-violet-400/60 transition shadow-sm"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/40 dark:border-white/15 bg-white/50 dark:bg-white/[0.06] px-3 py-2 text-xs font-semibold text-slate-800 dark:text-zinc-100 backdrop-blur-md hover:border-rose-400/55 hover:text-rose-600 dark:hover:text-rose-300 transition shadow-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset Demo Data</span>
              <span className="sm:hidden">Reset</span>
            </motion.button>
          </div>
        </div>

        {/* Navigation Tabs with Sliding Glass Pill */}
        <nav
          aria-label="Primary Navigation"
          className="flex items-center gap-1.5 overflow-x-auto pb-2.5 pt-0.5 no-scrollbar"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badgeCount =
              item.id === 'sessions'
                ? activeLearnerBookingsCount
                : item.id === 'mentor'
                ? incomingMentorBookedCount
                : 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`relative inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-700 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-600/90 via-indigo-600/90 to-cyan-500/85 shadow-lg shadow-violet-600/25 ring-1 ring-white/30 backdrop-blur-md"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                  {badgeCount > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold font-mono-tabular ${
                        isActive
                          ? 'bg-white/25 text-white'
                          : 'bg-cyan-500/20 text-cyan-800 dark:text-cyan-300'
                      }`}
                    >
                      {badgeCount}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
