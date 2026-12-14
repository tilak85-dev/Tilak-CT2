import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RefreshCw,
  ShieldCheck,
  Coins,
  Lock,
  Clock,
  CheckCircle2,
  Star,
  Cpu,
} from 'lucide-react';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import {
  MAX_ACTIVE_BOOKINGS,
  computeMemberBalance,
  getOpenFutureSlotsCount,
} from '../engine/skillSwapEngine';
import { AnimatedCounter } from './KineticText';

const SYSTEM_PRINCIPLES = [
  {
    id: 1,
    code: '1/5',
    title: 'Credit Conservation',
    detail: '10 base credits + exact ledger fold = immutable real-time member balance.',
    icon: Coins,
  },
  {
    id: 2,
    code: '2/5',
    title: '5-Gate Guard',
    detail: 'Blocks low balance, past/taken slots, 3-booking cap, overlaps & self-booking.',
    icon: Lock,
  },
  {
    id: 3,
    code: '3/5',
    title: '2-Hour Refund Shield',
    detail: '>=2h notice returns 100% credits; <2h notice refunds Math.floor(cost / 2).',
    icon: Clock,
  },
  {
    id: 4,
    code: '4/5',
    title: 'Escrow Completion',
    detail: 'Mentor earns credits only after start time passes and status moves to Completed.',
    icon: CheckCircle2,
  },
  {
    id: 5,
    code: '5/5',
    title: 'Verified Ratings',
    detail: 'One-time 1–5★ rating lock per completed session updates live offer averages.',
    icon: Star,
  },
];

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export default function HeroBanner({ onNavigate }) {
  const members = useSkillSwapStore((s) => s.members);
  const offers = useSkillSwapStore((s) => s.offers);
  const bookings = useSkillSwapStore((s) => s.bookings);
  const ledger = useSkillSwapStore((s) => s.ledger);
  const activeMemberId = useSkillSwapStore((s) => s.activeMemberId);

  const [principleIndex, setPrincipleIndex] = useState(0);

  const activeMember = members.find((m) => m.id === activeMemberId);
  const balance = computeMemberBalance(ledger, activeMemberId);
  const activeBookings = bookings.filter(
    (b) => b.learnerId === activeMemberId && b.status === 'Booked'
  ).length;
  const openOffersCount = offers.filter((o) => getOpenFutureSlotsCount(o) > 0).length;

  const activePrinciple = SYSTEM_PRINCIPLES[principleIndex];
  const PrincipleIcon = activePrinciple.icon;

  const handleCyclePrinciple = () => {
    setPrincipleIndex((prev) => (prev + 1) % SYSTEM_PRINCIPLES.length);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="glass-card glass-sheen relative overflow-hidden rounded-xl mb-6"
      style={{
        borderColor: 'rgba(var(--accent-primary-rgb), 0.38)',
        boxShadow:
          'inset 0 1px 0 rgba(255,255,255,0.18), 0 16px 40px -16px rgba(var(--accent-primary-rgb), 0.32)',
      }}
    >
      {/* Subtle Top Accent Rim */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full"
        style={{
          background:
            'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary), transparent)',
        }}
      />

      <div className="relative grid grid-cols-1 lg:grid-cols-12">
        {/* Diagonal Gradient Divider on Desktop */}
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute inset-y-0 left-[58.3333%] w-10 -translate-x-1/2 z-10 overflow-hidden"
        >
          <div
            className="h-full w-[2px] mx-auto rotate-[11deg] scale-y-125 opacity-70"
            style={{
              background:
                'linear-gradient(180deg, transparent, var(--accent-primary), var(--accent-secondary), transparent)',
            }}
          />
        </div>

        {/* LEFT ZONE: Editorial Headline & Rule Cycler */}
        <div className="lg:col-span-7 p-5 sm:p-7 lg:pr-10 space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Terminal Eyebrow with Roll Number 2601010044 */}
            <div
              data-testid="hero-roll-number"
              className="inline-flex items-center gap-2 rounded-lg border border-black/10 dark:border-white/15 bg-black/[0.04] dark:bg-black/30 px-3 py-1 font-mono-tabular text-xs font-bold text-slate-900 dark:text-white"
            >
              <span
                className="h-3.5 w-1 rounded-sm"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              />
              <span>&gt;_ MEMBER PROTOCOL // ROLL NO: 2601010044</span>
            </div>

            <span
              className="inline-flex items-center rounded-lg border px-2.5 py-1 font-mono-tabular text-[10px] font-bold uppercase tracking-wider"
              style={{
                borderColor: 'rgba(var(--accent-secondary-rgb), 0.45)',
                backgroundColor: 'rgba(var(--accent-secondary-rgb), 0.14)',
                color: 'var(--accent-secondary)',
              }}
            >
              PROTOCOL #01 // TIME-CREDIT EXCHANGE
            </span>
          </div>

          {/* Oversized Condensed Uppercase Display Headline */}
          <h1 className="font-condensed text-4xl sm:text-5xl xl:text-6xl font-extrabold uppercase leading-[0.94] tracking-tight">
            <span className="block text-slate-900 dark:text-white">TEACH AN HOUR.</span>
            <span
              className="block animate-gradient-text bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary), var(--accent-primary))',
              }}
            >
              EARN AN HOUR.
            </span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-700 dark:text-zinc-300 leading-relaxed max-w-xl">
            Welcome to SkillSwap Chrono-Glass Exchange. Trade real skills with zero cash—backed by
            immutable ledger accounting, 5-gate collision guards, and 2-hour refund protection.
          </p>

          {/* Interactive System Principle Cycler */}
          <div className="rounded-lg border border-black/10 dark:border-white/12 bg-black/[0.04] dark:bg-white/[0.04] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePrinciple.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="flex items-start sm:items-center gap-3 min-w-0"
              >
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 text-white"
                  style={{
                    background:
                      'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                  }}
                >
                  <PrincipleIcon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tabular text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 text-slate-700 dark:text-zinc-200">
                      [{activePrinciple.code}]
                    </span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {activePrinciple.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-zinc-400 mt-0.5 line-clamp-1">
                    {activePrinciple.detail}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              onClick={handleCyclePrinciple}
              className="inline-flex items-center justify-center gap-1.5 shrink-0 rounded-lg border border-black/15 dark:border-white/15 bg-white/40 dark:bg-white/[0.06] px-3 py-1.5 font-mono-tabular text-[11px] font-bold text-slate-900 dark:text-white hover:border-white/35 transition cursor-pointer"
            >
              <span>[{activePrinciple.code}] Cycle</span>
              <RefreshCw className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* RIGHT ZONE: Active Member Telemetry HUD */}
        <div className="lg:col-span-5 border-t lg:border-t-0 border-black/10 dark:border-white/10 p-5 sm:p-7 lg:pl-10 flex flex-col justify-between gap-4 bg-black/[0.02] dark:bg-black/20">
          {/* Active Member Identity */}
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-mono-tabular text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-400">
                ACTIVE MEMBER
              </div>
              <div className="font-condensed text-2xl font-extrabold uppercase tracking-wide text-slate-900 dark:text-white truncate mt-0.5">
                {activeMember?.name}
              </div>
              <div className="text-xs text-slate-600 dark:text-zinc-400 truncate">
                {activeMember?.headline}
              </div>
            </div>

            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-white/25 font-condensed text-xl font-extrabold text-white shadow-lg"
              style={{
                background:
                  'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              }}
            >
              {getInitials(activeMember?.name)}
            </div>
          </div>

          {/* 3 Structured Monospace Stat Boxes */}
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('wallet')}
              className="rounded-lg border border-black/10 dark:border-white/12 bg-white/40 dark:bg-white/[0.04] p-3 text-left hover:border-white/30 transition"
            >
              <div className="font-mono-tabular text-[10px] font-semibold text-slate-500 dark:text-zinc-400">
                CREDITS
              </div>
              <div
                className="font-mono-tabular text-xl font-extrabold mt-1"
                style={{ color: 'var(--accent-secondary)' }}
              >
                <AnimatedCounter value={balance} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('sessions')}
              className="rounded-lg border border-black/10 dark:border-white/12 bg-white/40 dark:bg-white/[0.04] p-3 text-left hover:border-white/30 transition"
            >
              <div className="font-mono-tabular text-[10px] font-semibold text-slate-500 dark:text-zinc-400">
                BOOKED
              </div>
              <div className="font-mono-tabular text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                <AnimatedCounter value={activeBookings} suffix={`/${MAX_ACTIVE_BOOKINGS}`} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('marketplace')}
              className="rounded-lg border border-black/10 dark:border-white/12 bg-white/40 dark:bg-white/[0.04] p-3 text-left hover:border-white/30 transition"
            >
              <div className="font-mono-tabular text-[10px] font-semibold text-slate-500 dark:text-zinc-400">
                OPEN
              </div>
              <div
                className="font-mono-tabular text-xl font-extrabold mt-1"
                style={{ color: 'var(--accent-primary)' }}
              >
                <AnimatedCounter value={openOffersCount} />
              </div>
            </button>
          </div>

          {/* Ledger Verification + Mini DSA Engine Telemetry Strip */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 font-mono-tabular text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>✓ 10 Base + Σ Ledger = Exact Balance</span>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-gradient-to-r from-rose-500/10 to-cyan-500/10 px-3 py-1.5 font-mono-tabular text-[10px] font-semibold text-slate-700 dark:text-zinc-200">
              <Cpu className="h-3.5 w-3.5 shrink-0 text-rose-400" />
              <span className="truncate">
                Interval Guard: s1 &lt; e2 &amp;&amp; s2 &lt; e1 • Rank: O(N log N)
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
