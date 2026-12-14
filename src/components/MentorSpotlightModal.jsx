import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Star,
  Award,
  Coins,
  BookOpen,
  Clock,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import {
  computeOfferRating,
  getOpenFutureSlotsCount,
} from '../engine/skillSwapEngine';
import { MemberAvatar, SkillCoverImage } from './SkillCoverImage';
import { getCategoryStyles } from '../utils/formatters';

export default function MentorSpotlightModal({
  mentorId,
  onClose,
  onSelectOffer,
}) {
  const members = useSkillSwapStore((s) => s.members);
  const offers = useSkillSwapStore((s) => s.offers);
  const bookings = useSkillSwapStore((s) => s.bookings);

  useEffect(() => {
    if (!mentorId) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mentorId, onClose]);

  const mentor = members.find((m) => m.id === mentorId);
  const mentorOffers = offers.filter((o) => o.mentorId === mentorId);
  const completedBookings = bookings.filter(
    (b) => b.mentorId === mentorId && b.status === 'Completed'
  );
  const ratedBookings = completedBookings.filter(
    (b) => typeof b.rating === 'number'
  );
  const averageRating =
    ratedBookings.length > 0
      ? Number(
          (
            ratedBookings.reduce((sum, b) => sum + b.rating, 0) /
            ratedBookings.length
          ).toFixed(2)
        )
      : 0;
  const totalEarned = completedBookings.reduce((sum, b) => sum + b.creditCost, 0);
  const now = Date.now();

  return (
    <AnimatePresence>
      {mentor && (
        <motion.div
          key="mentor-spotlight-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mentor-spotlight-name"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            key={mentor.id}
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="glass-card relative w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#111116] p-5 sm:p-6 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-black/10 dark:border-white/[0.08] pb-4">
              <div className="flex items-center gap-3.5">
                <MemberAvatar
                  member={mentor}
                  sizeClass="h-14 w-14"
                  textClass="text-lg"
                />
                <div>
                  <div className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                    <Sparkles className="h-3 w-3" />
                    <span>Mentor Spotlight</span>
                  </div>
                  <h2
                    id="mentor-spotlight-name"
                    className="font-display text-xl font-bold text-slate-900 dark:text-zinc-50"
                  >
                    {mentor.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
                    {mentor.headline}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close mentor profile"
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-white/10 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Bio */}
            <p className="mt-4 text-xs sm:text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">
              {mentor.bio || mentor.headline}
            </p>

            {/* Stats Row */}
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-black/10 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-zinc-400">
                  <Award className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Completed</span>
                </div>
                <div className="mt-1 font-mono-tabular text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  {completedBookings.length}
                </div>
              </div>

              <div className="rounded-xl border border-black/10 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-zinc-400">
                  <Star className="h-3.5 w-3.5 text-amber-500" />
                  <span>Avg Rating</span>
                </div>
                <div className="mt-1 font-mono-tabular text-lg font-bold text-amber-500">
                  {ratedBookings.length > 0
                    ? `★ ${averageRating} (${ratedBookings.length})`
                    : 'Unrated'}
                </div>
              </div>

              <div className="rounded-xl border border-black/10 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-zinc-400">
                  <Coins className="h-3.5 w-3.5 text-cyan-500" />
                  <span>Earned</span>
                </div>
                <div className="mt-1 font-mono-tabular text-lg font-bold text-cyan-600 dark:text-cyan-400">
                  +{totalEarned} cr
                </div>
              </div>
            </div>

            {/* Active Offers */}
            <div className="mt-5 space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-violet-500" />
                <span>Skill Offers by {mentor.name} ({mentorOffers.length})</span>
              </h3>

              {mentorOffers.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  No offers published yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {mentorOffers.map((offer) => {
                    const openSlots = getOpenFutureSlotsCount(offer, now);
                    const { averageRating: offerAvg, ratingCount } = computeOfferRating(
                      offer.id,
                      bookings
                    );
                    return (
                      <div
                        key={offer.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-black/10 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.03] p-3 hover:border-violet-500/40 transition"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <SkillCoverImage
                            src={offer.coverImage}
                            category={offer.category}
                            alt={offer.title}
                            className="h-14 w-20 rounded-lg shrink-0"
                            imgClassName=""
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getCategoryStyles(
                                  offer.category
                                )}`}
                              >
                                {offer.category}
                              </span>
                              <span className="text-[11px] font-mono-tabular text-cyan-600 dark:text-cyan-400 font-bold">
                                {offer.creditCost} cr
                              </span>
                            </div>
                            <p className="text-sm font-bold text-slate-900 dark:text-zinc-100 truncate">
                              {offer.title}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-zinc-400 flex items-center gap-2">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" /> {offer.duration}m
                              </span>
                              <span>•</span>
                              <span>
                                {ratingCount > 0 ? `★ ${offerAvg}` : 'New'}
                              </span>
                              <span>•</span>
                              <span
                                className={
                                  openSlots === 0
                                    ? 'text-rose-500 font-semibold'
                                    : 'text-cyan-600 dark:text-cyan-300 font-semibold'
                                }
                              >
                                {openSlots === 0
                                  ? 'Fully Booked'
                                  : `${openSlots} open`}
                              </span>
                            </p>
                          </div>
                        </div>

                        {onSelectOffer && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectOffer(offer.id);
                            }}
                            className="inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-110 transition shrink-0"
                          >
                            <span>View Slots</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
