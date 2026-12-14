import { useState, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  Search,
  Sparkles,
  Clock,
  Coins,
  Star,
  CalendarClock,
  FilterX,
  ArrowUpDown,
  Lock,
  Zap,
} from 'lucide-react';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import {
  CATEGORIES,
  LEVELS,
  computeOfferRating,
  getOpenFutureSlotsCount,
  getRecommendedOffers,
} from '../engine/skillSwapEngine';
import { getCategoryStyles, getLevelStyles } from '../utils/formatters';
import { MemberAvatar, SkillCoverImage } from './SkillCoverImage';
import SpotlightCard from './SpotlightCard';
import SectorHeader from './SectorHeader';

export default function Marketplace({ onOpenOffer, onInspectMentor }) {
  const offers = useSkillSwapStore((s) => s.offers);
  const members = useSkillSwapStore((s) => s.members);
  const bookings = useSkillSwapStore((s) => s.bookings);
  const activeMemberId = useSkillSwapStore((s) => s.activeMemberId);
  const pushToast = useSkillSwapStore((s) => s.pushToast);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [sortBy, setSortBy] = useState('rating-desc');

  const now = Date.now();
  const memberById = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members]
  );

  const recommendationState = useMemo(
    () =>
      getRecommendedOffers({
        offers,
        bookings,
        activeMemberId,
        now,
      }),
    [offers, bookings, activeMemberId, now]
  );

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return offers
      .filter((offer) => {
        if (selectedCategory !== 'All' && offer.category !== selectedCategory) {
          return false;
        }
        if (selectedLevel !== 'All' && offer.level !== selectedLevel) {
          return false;
        }
        if (q) {
          const mentorName = memberById.get(offer.mentorId)?.name?.toLowerCase() || '';
          const titleMatch = offer.title.toLowerCase().includes(q);
          const mentorMatch = mentorName.includes(q);
          if (!titleMatch && !mentorMatch) return false;
        }
        return true;
      })
      .slice()
      .sort((a, b) => {
        if (sortBy === 'cost-asc') {
          return a.creditCost - b.creditCost || a.title.localeCompare(b.title);
        }
        if (sortBy === 'cost-desc') {
          return b.creditCost - a.creditCost || a.title.localeCompare(b.title);
        }
        const ratingA = computeOfferRating(a.id, bookings).averageRating;
        const ratingB = computeOfferRating(b.id, bookings).averageRating;
        if (ratingB !== ratingA) return ratingB - ratingA;
        return getOpenFutureSlotsCount(b, now) - getOpenFutureSlotsCount(a, now);
      });
  }, [offers, selectedCategory, selectedLevel, searchQuery, sortBy, memberById, bookings, now]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLevel('All');
    setSortBy('rating-desc');
  };

  const handleOpenOffer = (offer) => {
    if (offer.mentorId === activeMemberId) {
      pushToast({
        type: 'error',
        title: 'Self-Booking Blocked',
        message: 'You cannot book your own skill offer. Opening slot preview.',
      });
    }
    onOpenOffer(offer.id);
  };

  const spotlightOffer = useMemo(() => {
    const openNonOwn = offers.filter(
      (o) => o.mentorId !== activeMemberId && getOpenFutureSlotsCount(o, now) > 0
    );
    const pool = openNonOwn.length > 0
      ? openNonOwn
      : offers.filter((o) => getOpenFutureSlotsCount(o, now) > 0);
    if (pool.length === 0) return offers[0] || null;
    return pool
      .slice()
      .sort((a, b) => {
        const ra = computeOfferRating(a.id, bookings).averageRating;
        const rb = computeOfferRating(b.id, bookings).averageRating;
        if (rb !== ra) return rb - ra;
        return getOpenFutureSlotsCount(b, now) - getOpenFutureSlotsCount(a, now);
      })[0];
  }, [offers, bookings, activeMemberId, now]);

  const spotlightMentor = spotlightOffer ? memberById.get(spotlightOffer.mentorId) : null;
  const spotlightOpenSlots = spotlightOffer ? getOpenFutureSlotsCount(spotlightOffer, now) : 0;
  const spotlightRating = spotlightOffer
    ? computeOfferRating(spotlightOffer.id, bookings)
    : { averageRating: 0, ratingCount: 0 };

  return (
    <div className="space-y-6">
      <SectorHeader
        eyebrow="SECTOR 01 // SKILL MARKETPLACE"
        title="THE SKILL EXCHANGE"
        complexityBadge="Filter: O(N) Predicate • Sort: O(N log N) Comparator"
      />

      {/* 2-Column Asymmetric Bento Row (60% Spotlight Offer / 40% Recommended) */}
      <section aria-label="Featured Bento Row" className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left (~60%): Spotlight Skill Offer */}
        {spotlightOffer && (
          <SpotlightCard
            asArticle={false}
            className="lg:col-span-7 rounded-xl p-0 flex flex-col justify-between glass-card-interactive"
          >
            <div className="grid grid-cols-1 sm:grid-cols-12 h-full">
              <div className="sm:col-span-5 relative min-h-[190px]">
                <SkillCoverImage
                  src={spotlightOffer.coverImage}
                  category={spotlightOffer.category}
                  alt={spotlightOffer.title}
                  className="h-full w-full min-h-[190px]"
                >
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <span
                      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-mono-tabular text-[10px] font-bold text-white shadow"
                      style={{
                        background:
                          'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                      }}
                    >
                      <Zap className="h-3 w-3" />
                      ⚡ SPOTLIGHT OFFER
                    </span>
                  </div>
                </SkillCoverImage>
              </div>

              <div className="sm:col-span-7 p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 mb-2">
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${getCategoryStyles(
                        spotlightOffer.category
                      )}`}
                    >
                      {spotlightOffer.category}
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${getLevelStyles(
                        spotlightOffer.level
                      )}`}
                    >
                      {spotlightOffer.level}
                    </span>
                    <span className="ml-auto font-mono-tabular text-xs font-bold text-amber-500 flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {spotlightRating.ratingCount > 0
                        ? `${spotlightRating.averageRating} (${spotlightRating.ratingCount})`
                        : 'New'}
                    </span>
                  </div>

                  <h3 className="font-condensed text-2xl font-extrabold uppercase tracking-wide text-slate-900 dark:text-white leading-tight">
                    {spotlightOffer.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-zinc-300 line-clamp-2">
                    {spotlightOffer.description}
                  </p>
                </div>

                <div className="space-y-3 pt-2 border-t border-black/10 dark:border-white/10">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => spotlightMentor && onInspectMentor(spotlightMentor.id)}
                      className="flex items-center gap-2 text-left group/mentor"
                    >
                      <MemberAvatar
                        member={spotlightMentor}
                        sizeClass="h-7 w-7"
                        textClass="text-[10px]"
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white group-hover/mentor:underline">
                          {spotlightMentor?.name}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                          {spotlightOffer.duration} min • {spotlightOpenSlots} open slot
                          {spotlightOpenSlots === 1 ? '' : 's'}
                        </div>
                      </div>
                    </button>

                    <span
                      className="font-mono-tabular text-sm font-extrabold"
                      style={{ color: 'var(--accent-secondary)' }}
                    >
                      {spotlightOffer.creditCost} cr
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={spotlightOpenSlots === 0}
                    onClick={() => handleOpenOffer(spotlightOffer)}
                    className="w-full rounded-lg theme-btn-primary px-4 py-2 text-xs font-bold uppercase tracking-wider transition disabled:opacity-50"
                  >
                    Book Spotlight Slot
                  </button>
                </div>
              </div>
            </div>
          </SpotlightCard>
        )}

        {/* Right (~40%): Recommended For You */}
        <section
          aria-labelledby="recommended-heading"
          className="lg:col-span-5 glass-card rounded-xl p-4 sm:p-5 flex flex-col justify-between"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <div
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-white"
                  style={{
                    background:
                      'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
                <div>
                  <h3
                    id="recommended-heading"
                    className="font-condensed text-lg font-extrabold uppercase tracking-wide text-slate-900 dark:text-white leading-none"
                  >
                    Recommended For You
                  </h3>
                  {recommendationState.hasBookedBefore && (
                    <p className="font-mono-tabular text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5">
                      Matched:{' '}
                      <span className="font-semibold" style={{ color: 'var(--accent-secondary)' }}>
                        {recommendationState.categories.join(', ')}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {!recommendationState.hasBookedBefore ? (
              <div className="rounded-lg border border-dashed border-black/15 dark:border-white/15 bg-black/[0.02] dark:bg-white/[0.02] p-4 text-xs text-slate-600 dark:text-zinc-400">
                You haven&apos;t booked any sessions yet — book a skill below to unlock
                personalized recommendations matched to your interests!
              </div>
            ) : recommendationState.offers.length === 0 ? (
              <div className="rounded-lg border border-dashed border-black/15 dark:border-white/15 bg-black/[0.02] dark:bg-white/[0.02] p-4 text-xs text-slate-600 dark:text-zinc-400">
                No additional open offers right now in your booked categories — explore all
                categories below!
              </div>
            ) : (
              <div className="space-y-2.5">
                {recommendationState.offers.slice(0, 3).map((offer) => {
                  const mentor = memberById.get(offer.mentorId);
                  const openSlots = getOpenFutureSlotsCount(offer, now);
                  const { averageRating, ratingCount } = computeOfferRating(offer.id, bookings);

                  return (
                    <div
                      key={offer.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.03] p-2.5 hover:border-white/25 transition"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <SkillCoverImage
                          src={offer.coverImage}
                          category={offer.category}
                          alt={offer.title}
                          className="h-11 w-12 rounded-md shrink-0"
                        />
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate">
                            {offer.title}
                          </h4>
                          <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                            {mentor?.name} • {offer.creditCost} cr •{' '}
                            {ratingCount > 0 ? `★ ${averageRating}` : 'New'} • {openSlots} open
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenOffer(offer)}
                        className="shrink-0 rounded-md theme-btn-primary px-2.5 py-1.5 text-[11px] font-bold transition"
                      >
                        Book
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </section>

      {/* Combined Search, Filter & Sort Bar */}
      <section className="glass-card rounded-xl p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <label htmlFor="marketplace-search" className="sr-only">
              Search by skill title or mentor name
            </label>
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              id="marketplace-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by skill title or mentor name..."
              className="w-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#09090B]/70 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          {/* Category Filter */}
          <div className="md:col-span-2">
            <label htmlFor="filter-category" className="sr-only">
              Filter by Category
            </label>
            <select
              id="filter-category"
              aria-label="Filter by Category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#09090B]/70 px-3 py-2 text-sm text-slate-900 dark:text-zinc-100 focus:border-violet-500 focus:outline-none"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Level Filter */}
          <div className="md:col-span-2">
            <label htmlFor="filter-level" className="sr-only">
              Filter by Level
            </label>
            <select
              id="filter-level"
              aria-label="Filter by Level"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#09090B]/70 px-3 py-2 text-sm text-slate-900 dark:text-zinc-100 focus:border-violet-500 focus:outline-none"
            >
              <option value="All">All Levels</option>
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-3 relative flex items-center">
            <label htmlFor="sort-offers" className="sr-only">
              Sort Offers
            </label>
            <ArrowUpDown className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
            <select
              id="sort-offers"
              aria-label="Sort Offers"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#09090B]/70 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-zinc-100 focus:border-violet-500 focus:outline-none"
            >
              <option value="rating-desc">Average Rating: High → Low</option>
              <option value="cost-asc">Credit Cost: Low → High</option>
              <option value="cost-desc">Credit Cost: High → Low</option>
            </select>
          </div>
        </div>

        {/* Category Quick Pills + Result Count */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {['All', ...CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  selectedCategory === cat
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'border border-black/10 dark:border-white/10 bg-slate-100/70 dark:bg-white/[0.03] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <span className="text-xs font-mono-tabular text-slate-500 dark:text-zinc-400">
            Showing {filteredOffers.length} of {offers.length} offers
          </span>
        </div>
      </section>

      {/* Offers Grid or Empty State */}
      {filteredOffers.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-500">
            <FilterX className="h-6 w-6" />
          </div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-zinc-100">
            No matching skill offers found
          </h3>
          <p className="text-sm text-slate-500 dark:text-zinc-400 max-w-md mx-auto">
            Try adjusting your search keywords, category, or level filters to see more peer
            sessions.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-violet-600/20 hover:brightness-110 transition"
          >
            <FilterX className="h-4 w-4" />
            <span>Clear Filters</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredOffers.map((offer, idx) => {
              const mentor = memberById.get(offer.mentorId);
              const openSlots = getOpenFutureSlotsCount(offer, now);
              const isFullyBooked = openSlots === 0;
              const isOwnOffer = offer.mentorId === activeMemberId;
              const { averageRating, ratingCount } = computeOfferRating(offer.id, bookings);

              return (
                <SpotlightCard
                  key={offer.id}
                  layout
                  initial={{ opacity: 0, y: 14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{
                    duration: 0.25,
                    delay: Math.min(idx * 0.03, 0.2),
                    layout: { type: 'spring', stiffness: 320, damping: 28 },
                  }}
                  className="rounded-xl flex flex-col justify-between glass-card-interactive"
                >
                  {/* Curated Skill Cover Banner */}
                  <SkillCoverImage
                    src={offer.coverImage}
                    category={offer.category}
                    alt={offer.title}
                    className="h-36 w-full"
                  >
                    {/* Top Left: Category + Level Overlay */}
                    <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md bg-black/45 ${getCategoryStyles(
                          offer.category
                        )}`}
                      >
                        {offer.category}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md bg-black/45 ${getLevelStyles(
                          offer.level
                        )}`}
                      >
                        {offer.level}
                      </span>
                    </div>

                    {/* Top Right: Own / Fully Booked State */}
                    <div className="absolute right-3 top-3">
                      {isOwnOffer && (
                        <span className="rounded-full border border-violet-400/50 bg-violet-600/85 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md shadow">
                          Your Offer
                        </span>
                      )}
                      {!isOwnOffer && isFullyBooked && (
                        <span className="rounded-full border border-rose-400/50 bg-rose-600/85 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md shadow">
                          Fully Booked
                        </span>
                      )}
                    </div>

                    {/* Bottom Left: Clickable Mentor Avatar Badge */}
                    <button
                      type="button"
                      onClick={() => mentor && onInspectMentor(mentor.id)}
                      className="absolute bottom-2.5 left-3 flex items-center gap-2 rounded-full border border-white/15 bg-black/55 pl-1 pr-2.5 py-1 text-left backdrop-blur-md hover:border-violet-400/60 transition"
                      title={`Inspect ${mentor?.name}'s mentor profile`}
                    >
                      <MemberAvatar
                        member={mentor}
                        sizeClass="h-6 w-6"
                        textClass="text-[10px]"
                      />
                      <span className="text-xs font-semibold text-white truncate max-w-[140px]">
                        {mentor?.name}
                      </span>
                    </button>
                  </SkillCoverImage>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-5 pt-4">
                    <div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-zinc-50 leading-snug">
                        {offer.title}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-zinc-400 line-clamp-2">
                        {offer.description}
                      </p>

                      <button
                        type="button"
                        onClick={() => mentor && onInspectMentor(mentor.id)}
                        className="mt-2.5 text-[11px] font-medium text-slate-500 dark:text-zinc-400 hover:text-violet-600 dark:hover:text-violet-300 transition text-left truncate block w-full"
                      >
                        {mentor?.headline}
                      </button>
                    </div>

                    {/* Metrics & CTA */}
                    <div className="mt-4 pt-3.5 border-t border-black/10 dark:border-white/[0.08] space-y-3">
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="flex items-center gap-1.5 text-slate-600 dark:text-zinc-300">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          <span className="font-mono-tabular">{offer.duration} min</span>
                        </div>

                        <div className="flex items-center justify-center gap-1 text-amber-600 dark:text-amber-400 font-semibold font-mono-tabular">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          <span>
                            {ratingCount > 0 ? `${averageRating} (${ratingCount})` : 'New'}
                          </span>
                        </div>

                        <div className="flex items-center justify-end gap-1 text-cyan-600 dark:text-cyan-400 font-bold font-mono-tabular">
                          <Coins className="h-3.5 w-3.5" />
                          <span>{offer.creditCost} cr</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-1.5 text-xs">
                          <CalendarClock
                            className={`h-3.5 w-3.5 ${
                              isFullyBooked ? 'text-rose-500' : 'text-cyan-500'
                            }`}
                          />
                          <span
                            className={`font-mono-tabular font-medium ${
                              isFullyBooked
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-cyan-700 dark:text-cyan-300'
                            }`}
                          >
                            {openSlots} open slot{openSlots === 1 ? '' : 's'}
                          </span>
                        </div>

                        {isFullyBooked ? (
                          <button
                            type="button"
                            disabled
                            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300 opacity-70 cursor-not-allowed"
                          >
                            <Lock className="h-3.5 w-3.5" />
                            <span>Fully Booked</span>
                          </button>
                        ) : isOwnOffer ? (
                          <button
                            type="button"
                            onClick={() => handleOpenOffer(offer)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/35 bg-violet-500/10 px-3.5 py-2 text-xs font-semibold text-violet-700 dark:text-violet-300 hover:bg-violet-500/20 transition"
                          >
                            <Lock className="h-3.5 w-3.5" />
                            <span>Your Offer</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenOffer(offer)}
                            className="rounded-lg theme-btn-primary px-4 py-2 text-xs font-semibold transition"
                          >
                            View Slots &amp; Book
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
