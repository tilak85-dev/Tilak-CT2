import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Store,
  CalendarDays,
  Wallet,
  GraduationCap,
  Trophy,
  UserCheck,
  Sparkles,
  CornerDownLeft,
  X,
} from 'lucide-react';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import { computeMemberBalance, getOpenFutureSlotsCount } from '../engine/skillSwapEngine';

const TAB_COMMANDS = [
  { id: 'marketplace', label: 'Go to Marketplace', subtitle: 'Browse skills, filters & recommendations', icon: Store },
  { id: 'sessions', label: 'Go to My Sessions', subtitle: 'List view, 7-day calendar & refunds', icon: CalendarDays },
  { id: 'wallet', label: 'Go to Credit Wallet', subtitle: 'Reconciled ledger & CSV export', icon: Wallet },
  { id: 'mentor', label: 'Go to Mentor Desk', subtitle: 'Publish offers & mark sessions completed', icon: GraduationCap },
  { id: 'leaderboard', label: 'Go to Mentor Leaderboard', subtitle: 'Top mentors by completed sessions & ratings', icon: Trophy },
];

export default function CommandPaletteModal({
  isOpen,
  onClose,
  onNavigate,
  onOpenOffer,
}) {
  const members = useSkillSwapStore((s) => s.members);
  const offers = useSkillSwapStore((s) => s.offers);
  const ledger = useSkillSwapStore((s) => s.ledger);
  const activeMemberId = useSkillSwapStore((s) => s.activeMemberId);
  const setActiveMember = useSkillSwapStore((s) => s.setActiveMember);

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [isOpen]);

  const memberById = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members]
  );

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = Date.now();

    const navActions = TAB_COMMANDS.map((t) => ({
      key: `tab-${t.id}`,
      group: 'Navigation',
      title: t.label,
      subtitle: t.subtitle,
      badge: 'Tab',
      icon: t.icon,
      run: () => onNavigate(t.id),
    }));

    const memberActions = members.map((m) => {
      const bal = computeMemberBalance(ledger, m.id);
      const isCurrent = m.id === activeMemberId;
      return {
        key: `member-${m.id}`,
        group: 'Demo Members',
        title: `Switch to ${m.name}`,
        subtitle: m.headline,
        badge: isCurrent ? `Active • ${bal} cr` : `${bal} cr`,
        icon: UserCheck,
        run: () => setActiveMember(m.id),
      };
    });

    const offerActions = offers.map((o) => {
      const mentor = memberById.get(o.mentorId);
      const openSlots = getOpenFutureSlotsCount(o, now);
      return {
        key: `offer-${o.id}`,
        group: 'Skill Offers',
        title: o.title,
        subtitle: `${mentor?.name || 'Mentor'} • ${o.category} • ${o.duration}m • ${
          openSlots === 0 ? 'Fully Booked' : `${openSlots} open`
        }`,
        badge: `${o.creditCost} cr`,
        icon: Sparkles,
        run: () => {
          onNavigate('marketplace');
          onOpenOffer(o.id);
        },
      };
    });

    const all = [...navActions, ...memberActions, ...offerActions];
    if (!q) return all;

    return all.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query, members, offers, ledger, activeMemberId, memberById, onNavigate, onOpenOffer, setActiveMember]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const executeItem = (item) => {
    if (!item) return;
    item.run();
    onClose();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (items.length === 0 ? 0 : (prev + 1) % items.length));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        items.length === 0 ? 0 : (prev - 1 + items.length) % items.length
      );
      return;
    }
    if (e.key === 'Enter' && items[selectedIndex]) {
      e.preventDefault();
      executeItem(items[selectedIndex]);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="cmdk-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 backdrop-blur-md p-4 pt-16 sm:pt-24"
          role="dialog"
          aria-modal="true"
          aria-label="Quick Jump Command Palette"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onKeyDown={handleKeyDown}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-black/15 dark:border-white/15 bg-white/95 dark:bg-[#111116]/95 shadow-2xl backdrop-blur-xl"
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 border-b border-black/10 dark:border-white/[0.08] px-4 py-3">
              <Search className="h-4 w-4 text-violet-500 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a tab, switch demo member, or open a skill offer..."
                aria-label="Command palette search"
                className="w-full bg-transparent text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="rounded-lg p-1 text-slate-400 hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Results List */}
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {items.length === 0 ? (
                <div className="py-10 text-center text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
                  No matching tabs, members, or skill offers.
                </div>
              ) : (
                items.map((item, idx) => {
                  const Icon = item.icon;
                  const isSelected = idx === selectedIndex;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => executeItem(item)}
                      className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                        isSelected
                          ? 'bg-gradient-to-r from-violet-600/20 to-indigo-600/15 border border-violet-500/40 text-slate-900 dark:text-white'
                          : 'border border-transparent text-slate-700 dark:text-zinc-300 hover:bg-slate-100/80 dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 ${
                            isSelected
                              ? 'bg-violet-600 text-white'
                              : 'bg-slate-200/70 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-400'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-semibold truncate">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                            {item.group} • {item.subtitle}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="rounded-md border border-black/10 dark:border-white/10 bg-slate-100 dark:bg-white/[0.05] px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-cyan-700 dark:text-cyan-300">
                          {item.badge}
                        </span>
                        {isSelected && (
                          <CornerDownLeft className="h-3.5 w-3.5 text-violet-500" />
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer Hints */}
            <div className="flex items-center justify-between border-t border-black/10 dark:border-white/[0.08] bg-slate-50/80 dark:bg-white/[0.02] px-4 py-2 text-[11px] text-slate-500 dark:text-zinc-400">
              <span>Use ↑↓ to navigate, ↵ to select</span>
              <span className="font-mono-tabular">ESC to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
