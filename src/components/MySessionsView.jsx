import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  List,
  CalendarDays,
  Star,
  XCircle,
  Lock,
  CheckCircle2,
  Clock,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import {
  computeOfferRating,
  previewCancellationRefund,
} from '../engine/skillSwapEngine';
import {
  formatDateTime,
  formatRelativeTime,
  formatShortDate,
  formatTimeOnly,
  getDayKey,
} from '../utils/formatters';
import { useLiveClock } from '../hooks/useLiveClock';
import CountdownPill from './CountdownPill';
import SectorHeader from './SectorHeader';

function getStatusBadge(status) {
  switch (status) {
    case 'Booked':
      return 'border-cyan-500/35 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300';
    case 'Completed':
      return 'border-emerald-500/35 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
    case 'Cancelled':
      return 'border-rose-500/35 bg-rose-500/15 text-rose-700 dark:text-rose-300';
    default:
      return 'border-zinc-500/35 bg-zinc-500/15 text-zinc-400';
  }
}

export default function MySessionsView({ onNavigate, onInspectMentor }) {
  const bookings = useSkillSwapStore((s) => s.bookings);
  const members = useSkillSwapStore((s) => s.members);
  const activeMemberId = useSkillSwapStore((s) => s.activeMemberId);
  const setActiveMember = useSkillSwapStore((s) => s.setActiveMember);
  const cancelSession = useSkillSwapStore((s) => s.cancelSession);
  const submitSessionRating = useSkillSwapStore((s) => s.submitSessionRating);

  const [viewMode, setViewMode] = useState('list');
  const [draftRatings, setDraftRatings] = useState({});

  const now = useLiveClock(1000);
  const memberById = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members]
  );

  // Active member's learner bookings
  const myLearnerBookings = useMemo(() => {
    return bookings
      .filter((b) => b.learnerId === activeMemberId)
      .slice()
      .sort((a, b) => {
        if (a.status === 'Booked' && b.status !== 'Booked') return -1;
        if (a.status !== 'Booked' && b.status === 'Booked') return 1;
        return a.status === 'Booked'
          ? a.startTime - b.startTime
          : b.startTime - a.startTime;
      });
  }, [bookings, activeMemberId]);

  // 7-day calendar columns starting from today
  const calendarDays = useMemo(() => {
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const days = [];
    for (let i = 0; i < 7; i += 1) {
      const dayTs = startOfToday.getTime() + i * 24 * 60 * 60 * 1000;
      const dayKey = getDayKey(dayTs);
      const daySessions = bookings
        .filter(
          (b) =>
            (b.learnerId === activeMemberId || b.mentorId === activeMemberId) &&
            getDayKey(b.startTime) === dayKey
        )
        .slice()
        .sort((a, b) => a.startTime - b.startTime);

      days.push({
        dayKey,
        dayTs,
        label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : formatShortDate(dayTs),
        subLabel: formatShortDate(dayTs),
        sessions: daySessions,
      });
    }
    return days;
  }, [bookings, activeMemberId, now]);

  const handleViewAsMentor = (mentorId) => {
    setActiveMember(mentorId);
    if (onNavigate) onNavigate('mentor');
  };

  return (
    <div className="space-y-6">
      <SectorHeader
        eyebrow="SECTOR 03 // ACTIVE SCHEDULE"
        title="MY SESSIONS & CALENDAR"
        complexityBadge="Overlap Guard: s1 < e2 && s2 < e1 • Refund: O(1)"
      />

      {/* Header + List/Calendar Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
            Manage booked sessions, live 2-hour refund countdowns, and locked mentor ratings.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Session View Mode"
          className="inline-flex rounded-xl border border-black/10 dark:border-white/10 bg-slate-100 dark:bg-[#111116] p-1 self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'list'}
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              viewMode === 'list'
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>List View</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'calendar'}
            onClick={() => setViewMode('calendar')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              viewMode === 'calendar'
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            <span>7-Day Calendar</span>
          </button>
        </div>
      </div>

      {/* Refund Policy Info Strip */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-violet-500/25 bg-violet-500/10 px-4 py-2.5 text-xs text-violet-900 dark:text-violet-200">
        <AlertCircle className="h-4 w-4 text-violet-500 shrink-0" />
        <span>
          <strong>Cancellation Policy:</strong> Cancel <strong>≥ 2 hours</strong> before start for a{' '}
          <strong>100% refund</strong>, or <strong>&lt; 2 hours</strong> before start for a{' '}
          <strong>50% rounded-down refund</strong>. Completed sessions can be rated once (1–5★).
        </span>
      </div>

      {viewMode === 'list' ? (
        myLearnerBookings.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 text-center space-y-2">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-zinc-100">
              No booked sessions yet
            </h3>
            <p className="text-sm text-slate-500 dark:text-zinc-400">
              Visit the Marketplace tab to book your first peer session.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {myLearnerBookings.map((booking, idx) => {
              const mentor = memberById.get(booking.mentorId);
              const isBooked = booking.status === 'Booked';
              const isCompleted = booking.status === 'Completed';
              const isRated = typeof booking.rating === 'number';
              const refundPreview = isBooked
                ? previewCancellationRefund(booking, now)
                : null;
              const selectedDraftRating = draftRatings[booking.id] || 5;
              const offerRating = computeOfferRating(booking.offerId, bookings);

              return (
                <motion.article
                  key={booking.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: Math.min(idx * 0.05, 0.25) }}
                  className="glass-card glass-sheen rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-violet-400/45"
                >
                  {/* Left: Session Info */}
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-slate-200/80 dark:bg-white/10 px-2 py-0.5 font-mono-tabular text-xs font-bold text-slate-800 dark:text-zinc-100">
                        {booking.id}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadge(
                          booking.status
                        )}`}
                      >
                        {booking.status}
                      </span>
                      {isBooked ? (
                        <CountdownPill startTime={booking.startTime} now={now} />
                      ) : (
                        <span className="text-xs font-mono-tabular text-slate-500 dark:text-zinc-400">
                          {formatRelativeTime(booking.startTime, now)}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-zinc-50">
                        {booking.offerTitle}
                      </h3>
                      <div className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span>
                          Mentor:{' '}
                          <button
                            type="button"
                            onClick={() => onInspectMentor && mentor && onInspectMentor(mentor.id)}
                            className="font-semibold text-slate-800 dark:text-zinc-200 hover:text-violet-600 dark:hover:text-violet-300 underline decoration-dotted underline-offset-2 transition"
                          >
                            {mentor?.name}
                          </button>
                        </span>
                        <span>•</span>
                        <span>
                          {formatDateTime(booking.startTime)} ({booking.duration} min)
                        </span>
                        <span>•</span>
                        <span className="font-mono-tabular font-semibold text-cyan-600 dark:text-cyan-400">
                          {booking.creditCost} credits
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {isBooked && refundPreview && (
                        <p className="text-xs text-slate-500 dark:text-zinc-400">
                          If cancelled now:{' '}
                          <span
                            className={`font-semibold ${
                              refundPreview.isFullRefund
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            +{refundPreview.refundAmount} credit
                            {refundPreview.refundAmount === 1 ? '' : 's'} refund (
                            {refundPreview.isFullRefund ? '≥2h full refund' : '<2h 50% rounded-down'}
                            )
                          </span>
                        </p>
                      )}

                      {booking.status === 'Cancelled' && (
                        <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">
                          Cancelled — Refunded +{booking.refundAmount ?? 0} credit
                          {(booking.refundAmount ?? 0) === 1 ? '' : 's'}.
                        </p>
                      )}

                      {/* Demo-Supercharger: One-Click Switch to Counterparty (Mentor) */}
                      {mentor && (
                        <button
                          type="button"
                          onClick={() => handleViewAsMentor(mentor.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-black/10 dark:border-white/10 bg-slate-100/70 dark:bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-zinc-300 hover:border-violet-500/40 hover:text-violet-600 dark:hover:text-violet-300 transition"
                        >
                          <span>View as {mentor.name}</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Right: Actions (Cancel + Rating) */}
                  <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-3 shrink-0">
                    {/* Rating Control for Completed sessions */}
                    {isCompleted && (
                      <div className="rounded-xl border border-black/10 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-3.5 py-2.5">
                        {isRated ? (
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`h-4 w-4 ${
                                    star <= booking.rating
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'text-zinc-400 dark:text-zinc-600'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                              <Lock className="h-3 w-3" />
                              Rated {booking.rating}/5 (Offer avg ★ {offerRating.averageRating})
                            </span>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-xs font-semibold text-slate-700 dark:text-zinc-200">
                              Rate Session:
                            </span>
                            <div
                              className="flex items-center gap-1"
                              role="group"
                              aria-label={`Rate ${booking.offerTitle}`}
                            >
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  aria-label={`${star} star${star === 1 ? '' : 's'}`}
                                  onClick={() =>
                                    setDraftRatings((prev) => ({
                                      ...prev,
                                      [booking.id]: star,
                                    }))
                                  }
                                  className="p-0.5 hover:scale-110 transition-transform"
                                >
                                  <Star
                                    className={`h-4 w-4 ${
                                      star <= selectedDraftRating
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-zinc-400 dark:text-zinc-600'
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                submitSessionRating(booking.id, selectedDraftRating)
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-amber-500 hover:bg-amber-600 px-3 py-1 text-xs font-bold text-slate-950 transition"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Submit {selectedDraftRating}★
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Cancel Button */}
                    {isBooked ? (
                      <button
                        type="button"
                        onClick={() => cancelSession(booking.id)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 transition"
                      >
                        <XCircle className="h-4 w-4" />
                        <span>Cancel Session</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => cancelSession(booking.id)}
                        title="Cancellation is blocked for Completed or Cancelled sessions"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-black/10 dark:border-white/10 bg-slate-100 dark:bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-slate-500 dark:text-zinc-500 hover:border-rose-500/30 transition"
                      >
                        <Lock className="h-3.5 w-3.5" />
                        <span>Cancel Locked</span>
                      </button>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        )
      ) : (
        /* Optional Enhancement #2: 7-Day Calendar View */
        <section aria-label="7-Day Upcoming Calendar" className="grid grid-cols-1 md:grid-cols-7 gap-3">
          {calendarDays.map((day) => (
            <div
              key={day.dayKey}
              className="glass-card rounded-2xl p-3 flex flex-col min-h-[220px]"
            >
              <div className="border-b border-black/10 dark:border-white/[0.08] pb-2 mb-2.5">
                <div className="font-display text-xs font-bold text-slate-900 dark:text-zinc-100">
                  {day.label}
                </div>
                <div className="text-[11px] font-mono-tabular text-slate-500 dark:text-zinc-400">
                  {day.subLabel}
                </div>
              </div>

              {day.sessions.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-center text-[11px] text-slate-400 dark:text-zinc-600 px-1">
                  No sessions
                </div>
              ) : (
                <div className="space-y-2">
                  {day.sessions.map((session) => {
                    const isTeaching = session.mentorId === activeMemberId;
                    const peer = memberById.get(
                      isTeaching ? session.learnerId : session.mentorId
                    );
                    return (
                      <div
                        key={session.id}
                        className={`rounded-xl border p-2.5 text-xs space-y-1 ${
                          session.status === 'Cancelled'
                            ? 'border-rose-500/25 bg-rose-500/5 opacity-70'
                            : isTeaching
                            ? 'border-violet-500/35 bg-violet-500/10'
                            : 'border-cyan-500/35 bg-cyan-500/10'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="inline-flex items-center gap-1 font-mono-tabular text-[10px] font-bold text-slate-800 dark:text-zinc-100">
                            <Clock className="h-3 w-3" />
                            {formatTimeOnly(session.startTime)}
                          </span>
                          <span
                            className={`rounded-full border px-1.5 py-0.5 text-[9px] font-bold ${getStatusBadge(
                              session.status
                            )}`}
                          >
                            {session.status}
                          </span>
                        </div>
                        <p className="font-semibold text-slate-900 dark:text-zinc-100 leading-tight line-clamp-2">
                          {session.offerTitle}
                        </p>
                        <p className="text-[10px] text-slate-600 dark:text-zinc-400">
                          {isTeaching ? 'Teaching' : 'Learning'} • {peer?.name}
                        </p>
                        <p className="text-[10px] font-mono-tabular text-slate-500 dark:text-zinc-400">
                          {session.id} • {session.creditCost} cr
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
