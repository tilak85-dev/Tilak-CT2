import { Sparkles, Zap, ShieldCheck, Clock } from 'lucide-react';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import { getOpenFutureSlotsCount } from '../engine/skillSwapEngine';

/**
 * Infinite smooth frosted-glass marquee strip showcasing live open skills,
 * active mentors, and platform guarantees. Pauses on hover.
 */
export default function SkillMarquee({ onOpenOffer }) {
  const offers = useSkillSwapStore((s) => s.offers);
  const members = useSkillSwapStore((s) => s.members);
  const memberById = new Map(members.map((m) => [m.id, m]));
  const now = Date.now();

  const openOffers = offers.filter((o) => getOpenFutureSlotsCount(o, now) > 0);

  const items = openOffers.map((offer) => {
    const mentor = memberById.get(offer.mentorId);
    const openCount = getOpenFutureSlotsCount(offer, now);
    return {
      id: offer.id,
      title: offer.title,
      mentor: mentor?.name || 'Mentor',
      cost: offer.creditCost,
      openCount,
    };
  });

  if (items.length === 0) return null;

  const renderTrack = (prefix) =>
    items.map((item) => (
      <button
        key={`${prefix}-${item.id}`}
        type="button"
        onClick={() => onOpenOffer && onOpenOffer(item.id)}
        className="mx-2 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/40 dark:bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-slate-800 dark:text-zinc-100 backdrop-blur-md hover:border-cyan-400/60 hover:bg-white/60 dark:hover:bg-white/[0.12] transition shrink-0"
      >
        <Sparkles className="h-3 w-3 text-violet-500 dark:text-violet-400" />
        <span className="font-semibold">{item.title}</span>
        <span className="text-slate-500 dark:text-zinc-400">by {item.mentor}</span>
        <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 font-mono-tabular text-[10px] font-bold text-cyan-700 dark:text-cyan-300">
          {item.cost} cr • {item.openCount} open
        </span>
      </button>
    ));

  return (
    <div className="marquee-wrapper glass-card mb-6 rounded-xl py-2.5 px-3 overflow-hidden relative">
      {/* Edge fade masks */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[var(--bg-primary)]/90 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[var(--bg-primary)]/90 to-transparent" />

      <div className="flex items-center gap-3">
        <div
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono-tabular text-[10px] font-bold shrink-0 z-20 backdrop-blur-md"
          style={{
            borderColor: 'rgba(var(--accent-primary-rgb), 0.4)',
            backgroundColor: 'rgba(var(--accent-primary-rgb), 0.14)',
            color: 'var(--accent-secondary)',
          }}
        >
          <Zap className="h-3 w-3 text-amber-400 animate-pulse" />
          <span>LIVE EXCHANGE</span>
        </div>

        <div className="overflow-hidden flex-1">
          <div className="animate-marquee items-center">
            <div className="flex items-center">
              {renderTrack('a')}
              <span className="mx-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 shrink-0">
                <ShieldCheck className="h-3.5 w-3.5" />
                Roll No: 2601010044 • Ledger Verified
              </span>
              <span className="mx-2 inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 shrink-0">
                <Clock className="h-3.5 w-3.5" />
                2h Full Refund Shield
              </span>
            </div>
            <div className="flex items-center" aria-hidden="true">
              {renderTrack('b')}
              <span className="mx-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 shrink-0">
                <ShieldCheck className="h-3.5 w-3.5" />
                Roll No: 2601010044 • Ledger Verified
              </span>
              <span className="mx-2 inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 shrink-0">
                <Clock className="h-3.5 w-3.5" />
                2h Full Refund Shield
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
