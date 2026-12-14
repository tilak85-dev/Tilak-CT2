import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sliders,
  Sun,
  Moon,
  RotateCcw,
  Menu,
  X,
  Command,
  ShieldCheck,
  Store,
  Wallet,
  CalendarDays,
  GraduationCap,
  Trophy,
  Cpu,
} from 'lucide-react';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import {
  MAX_ACTIVE_BOOKINGS,
  computeMemberBalance,
  getOpenFutureSlotsCount,
} from '../engine/skillSwapEngine';
import { AnimatedCounter } from './KineticText';

function SkillSwapEmblem() {
  return (
    <div
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/25 shadow-md"
      style={{
        background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
      }}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-5 w-5 text-white"
        aria-hidden="true"
      >
        <path
          d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 10.5L12 8.5L15.5 10.5M8.5 13.5L12 15.5L15.5 13.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export default function CommandSidebar({
  activeTab,
  onChangeTab,
  onOpenCommandPalette,
  onOpenGlassStudio,
}) {
  const members = useSkillSwapStore((s) => s.members);
  const offers = useSkillSwapStore((s) => s.offers);
  const ledger = useSkillSwapStore((s) => s.ledger);
  const bookings = useSkillSwapStore((s) => s.bookings);
  const activeMemberId = useSkillSwapStore((s) => s.activeMemberId);
  const theme = useSkillSwapStore((s) => s.theme);
  const lastCreditDelta = useSkillSwapStore((s) => s.lastCreditDelta);
  const setActiveMember = useSkillSwapStore((s) => s.setActiveMember);
  const toggleTheme = useSkillSwapStore((s) => s.toggleTheme);
  const resetDemoData = useSkillSwapStore((s) => s.resetDemoData);

  const [mobileOpen, setMobileOpen] = useState(false);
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

  const now = Date.now();
  const activeBalance = computeMemberBalance(ledger, activeMemberId);
  const openOffersCount = offers.filter((o) => getOpenFutureSlotsCount(o, now) > 0).length;
  const activeBookingsCount = bookings.filter(
    (b) => b.learnerId === activeMemberId && b.status === 'Booked'
  ).length;
  const incomingMentorCount = bookings.filter(
    (b) => b.mentorId === activeMemberId && b.status === 'Booked'
  ).length;

  const progressPct = Math.min(100, Math.round((activeBookingsCount / MAX_ACTIVE_BOOKINGS) * 100));

  const navItems = [
    {
      id: 'marketplace',
      num: '01',
      label: 'MARKETPLACE',
      count: openOffersCount,
      icon: Store,
    },
    {
      id: 'wallet',
      num: '02',
      label: 'CREDIT WALLET',
      count: `${activeBalance}`,
      icon: Wallet,
    },
    {
      id: 'sessions',
      num: '03',
      label: 'MY SESSIONS',
      count: activeBookingsCount,
      icon: CalendarDays,
    },
    {
      id: 'mentor',
      num: '04',
      label: 'MENTOR DESK',
      count: incomingMentorCount,
      icon: GraduationCap,
    },
    {
      id: 'leaderboard',
      num: '05',
      label: 'LEADERBOARD',
      count: null,
      icon: Trophy,
    },
  ];

  const handleNavClick = (tabId) => {
    onChangeTab(tabId);
    setMobileOpen(false);
  };

  const renderSidebarContent = (isMobileDrawer = false) => (
    <div className="flex h-full flex-col justify-between p-4 gap-3.5 overflow-y-auto no-scrollbar">
      <div className="space-y-3.5">
        {/* 1. Identity Header */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleNavClick('marketplace')}
            className="flex items-center gap-2.5 text-left group"
          >
            <SkillSwapEmblem />
            <div>
              <div className="font-condensed text-xl font-extrabold uppercase tracking-wider text-slate-900 dark:text-white leading-none">
                SKILLSWAP OS
              </div>
              <div className="font-mono-tabular text-[10px] font-medium uppercase tracking-widest text-slate-500 dark:text-zinc-400 mt-1">
                CHRONO-GLASS EXCHANGE
              </div>
            </div>
          </button>

          {isMobileDrawer && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="rounded-lg border border-black/10 dark:border-white/10 p-1.5 text-slate-600 dark:text-zinc-300"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* 2. Roll Number Strip */}
        <div
          data-testid="nav-roll-number"
          className="relative flex items-center justify-between rounded-lg border border-black/10 dark:border-white/15 bg-black/[0.04] dark:bg-white/[0.04] px-3 py-2 overflow-hidden"
        >
          <span
            className="absolute inset-y-0 left-0 w-1"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          />
          <span className="font-mono-tabular text-[11px] font-bold tracking-wider text-slate-900 dark:text-white pl-1.5">
            ROLL NO: 2601010044
          </span>
          <span className="relative flex h-2 w-2" title="System Active">
            <span
              className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
              style={{ backgroundColor: 'var(--accent-secondary)' }}
            />
            <span
              className="relative inline-flex rounded-full h-2 w-2"
              style={{ backgroundColor: 'var(--accent-secondary)' }}
            />
          </span>
        </div>

        {/* 3. Live Credit Core Card */}
        <div className="rounded-lg border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.03] p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              LIVE CREDIT CORE
            </span>
            <span className="inline-flex items-center gap-1 rounded border border-emerald-500/35 bg-emerald-500/15 px-1.5 py-0.5 font-mono-tabular text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-2.5 w-2.5" />
              RECONCILED
            </span>
          </div>

          <div className="relative flex items-baseline justify-between gap-2">
            <div
              data-testid="header-live-balance"
              className="font-condensed text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-none"
            >
              <AnimatedCounter value={activeBalance} suffix=" CR" />
            </div>

            <AnimatePresence>
              {visibleDelta && (
                <motion.span
                  key={visibleDelta.id}
                  initial={{ opacity: 0, y: 6, scale: 0.85 }}
                  animate={{ opacity: 1, y: -14, scale: 1 }}
                  exit={{ opacity: 0, y: -26, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  className={`pointer-events-none absolute left-14 -top-1 rounded border px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold shadow ${
                    visibleDelta.delta >= 0
                      ? 'border-emerald-400/50 bg-emerald-950/90 text-emerald-300'
                      : 'border-rose-400/50 bg-rose-950/90 text-rose-300'
                  }`}
                >
                  {visibleDelta.delta >= 0 ? `+${visibleDelta.delta}` : `${visibleDelta.delta}`}
                </motion.span>
              )}
            </AnimatePresence>

            <span className="font-mono-tabular text-[11px] font-semibold text-slate-600 dark:text-zinc-300">
              {activeBookingsCount}/{MAX_ACTIVE_BOOKINGS} ACTIVE
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
            <motion.div
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              className="h-full rounded-full"
              style={{
                background:
                  'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
                boxShadow: '0 0 10px rgba(var(--accent-secondary-rgb), 0.6)',
              }}
            />
          </div>
        </div>

        {/* 4. Active Member Switcher + Quick Jump */}
        <div className="space-y-2">
          <div className="rounded-lg border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.03] px-3 py-2">
            <label
              htmlFor={isMobileDrawer ? 'demo-member-switcher-mobile' : 'demo-member-switcher'}
              className="block font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-1"
            >
              ACTIVE MEMBER
            </label>
            <select
              id={isMobileDrawer ? 'demo-member-switcher-mobile' : 'demo-member-switcher'}
              aria-label="Demo Member Switcher"
              value={activeMemberId}
              onChange={(e) => setActiveMember(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-slate-900 dark:text-zinc-100 focus:outline-none cursor-pointer"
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
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenCommandPalette();
            }}
            className="flex w-full items-center justify-between rounded-lg border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.03] px-3 py-2 font-mono-tabular text-[11px] font-semibold text-slate-700 dark:text-zinc-200 hover:border-white/25 transition"
          >
            <span className="inline-flex items-center gap-1.5">
              <Command className="h-3.5 w-3.5" style={{ color: 'var(--accent-secondary)' }} />
              ⌘K QUICK JUMP
            </span>
            <span className="rounded border border-black/10 dark:border-white/15 px-1.5 py-0.5 text-[9px] text-slate-500 dark:text-zinc-400">
              PALETTE
            </span>
          </button>
        </div>

        {/* 5. Numbered Command Navigation (01–05) */}
        <nav aria-label="Primary Command Navigation" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition ${
                  isActive
                    ? 'text-slate-950 dark:text-white'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:bg-black/[0.03] dark:hover:bg-white/[0.03]'
                }`}
              >
                {isActive && (
                  <>
                    <motion.span
                      layoutId={isMobileDrawer ? 'sidebarActiveFillMob' : 'sidebarActiveFill'}
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-lg border theme-accent-border theme-accent-tint"
                    />
                    <motion.span
                      layoutId={isMobileDrawer ? 'sidebarActiveBarMob' : 'sidebarActiveBar'}
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r"
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        boxShadow: '0 0 12px var(--accent-primary)',
                      }}
                    />
                  </>
                )}

                <span className="relative z-10 flex items-center gap-2.5 min-w-0">
                  <span
                    className="font-mono-tabular text-[11px] font-bold"
                    style={isActive ? { color: 'var(--accent-secondary)' } : undefined}
                  >
                    {item.num}
                  </span>
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="font-mono-tabular text-xs font-bold tracking-wide truncate">
                    {item.label}
                  </span>
                </span>

                {item.count !== null && (
                  <span
                    className={`relative z-10 rounded px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold ${
                      isActive
                        ? 'bg-black/10 dark:bg-white/15 text-slate-900 dark:text-white'
                        : 'bg-black/5 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* 6. Bottom Controls + DSA Engine Telemetry */}
      <div className="space-y-2.5 pt-2 border-t border-black/10 dark:border-white/10">
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenGlassStudio();
            }}
            className="flex flex-col items-center justify-center gap-1 rounded-lg border theme-accent-border theme-accent-tint px-1.5 py-2 font-mono-tabular text-[9px] font-bold text-slate-900 dark:text-white hover:brightness-110 transition"
            title="Open Glass & Theme Studio"
          >
            <Sliders className="h-3.5 w-3.5" style={{ color: 'var(--accent-secondary)' }} />
            <span>GLASS STUDIO</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex flex-col items-center justify-center gap-1 rounded-lg border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.03] px-1.5 py-2 font-mono-tabular text-[9px] font-bold text-slate-700 dark:text-zinc-200 hover:border-white/25 transition"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span>{theme === 'dark' ? 'LIGHT' : 'DARK'}</span>
          </button>

          <button
            type="button"
            onClick={resetDemoData}
            className="flex flex-col items-center justify-center gap-1 rounded-lg border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.03] px-1.5 py-2 font-mono-tabular text-[9px] font-bold text-slate-700 dark:text-zinc-200 hover:border-rose-400/50 hover:text-rose-500 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>RESET</span>
          </button>
        </div>

        <div className="rounded-lg border border-black/10 dark:border-white/10 bg-black/[0.04] dark:bg-black/25 p-2.5 space-y-1">
          <div className="flex items-center gap-1.5 font-mono-tabular text-[9px] font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
            <Cpu className="h-3 w-3" style={{ color: 'var(--accent-secondary)' }} />
            <span>DSA ENGINE TELEMETRY</span>
          </div>
          <p className="font-mono-tabular text-[10px] text-slate-600 dark:text-zinc-400 leading-tight">
            • Fold Ledger: O(L) | Sort: O(N log N)
          </p>
          <p className="font-mono-tabular text-[10px] text-slate-600 dark:text-zinc-400 leading-tight">
            • 5-Gate Guard • Interval Overlap
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Left Command Sidebar (280px) */}
      <aside
        aria-label="Command Sidebar"
        className="hidden lg:block w-[280px] shrink-0 lg:sticky lg:top-0 lg:h-screen z-30 glass-card border-y-0 border-l-0 rounded-none"
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Sticky Command Header Bar */}
      <header className="lg:hidden sticky top-0 z-30 glass-card border-x-0 border-t-0 rounded-none px-4 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open Command Sidebar"
            className="rounded-lg border border-black/10 dark:border-white/15 p-2 text-slate-800 dark:text-white"
          >
            <Menu className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <div className="font-condensed text-base font-extrabold uppercase tracking-wider text-slate-900 dark:text-white leading-none">
              SKILLSWAP OS
            </div>
            <div className="font-mono-tabular text-[10px] font-bold text-slate-600 dark:text-zinc-300 truncate mt-0.5">
              ROLL NO: 2601010044
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="rounded-lg border border-black/10 dark:border-white/15 bg-black/[0.04] dark:bg-white/[0.05] px-2.5 py-1 font-mono-tabular text-xs font-bold text-slate-900 dark:text-white">
            {activeBalance} CR
          </span>
          <button
            type="button"
            onClick={onOpenGlassStudio}
            aria-label="Open Glass Studio"
            className="rounded-lg border theme-accent-border theme-accent-tint p-2 text-slate-900 dark:text-white"
          >
            <Sliders className="h-4 w-4" style={{ color: 'var(--accent-secondary)' }} />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/55 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 32 }}
              className="relative z-10 w-[280px] h-full glass-card rounded-none"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
