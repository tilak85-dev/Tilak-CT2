import { useState, useMemo } from 'react';
import {
  PlusCircle,
  Trash2,
  CalendarPlus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Briefcase,
  ArrowRight,
} from 'lucide-react';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import {
  ALLOWED_DURATIONS,
  CATEGORIES,
  LEVELS,
} from '../engine/skillSwapEngine';
import { formatDateTime } from '../utils/formatters';
import { useLiveClock } from '../hooks/useLiveClock';
import CountdownPill from './CountdownPill';
import SectorHeader from './SectorHeader';

function toLocalDateTimeInputValue(ts) {
  const d = new Date(ts);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function MentorDeskView({ onNavigate }) {
  const members = useSkillSwapStore((s) => s.members);
  const offers = useSkillSwapStore((s) => s.offers);
  const bookings = useSkillSwapStore((s) => s.bookings);
  const activeMemberId = useSkillSwapStore((s) => s.activeMemberId);
  const setActiveMember = useSkillSwapStore((s) => s.setActiveMember);
  const publishOffer = useSkillSwapStore((s) => s.publishOffer);
  const markSessionCompleted = useSkillSwapStore((s) => s.markSessionCompleted);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Programming');
  const [level, setLevel] = useState('Intermediate');
  const [duration, setDuration] = useState(60);
  const [creditCost, setCreditCost] = useState(3);
  const [slotInput, setSlotInput] = useState(() =>
    toLocalDateTimeInputValue(Date.now() + 24 * 60 * 60 * 1000)
  );
  const [slots, setSlots] = useState([]);
  const [formError, setFormError] = useState(null);
  const [actionError, setActionError] = useState(null);

  const now = useLiveClock(1000);
  const memberById = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members]
  );

  // Incoming bookings on active mentor's offers sorted by startTime ascending
  const incomingBookings = useMemo(() => {
    return bookings
      .filter((b) => b.mentorId === activeMemberId)
      .slice()
      .sort((a, b) => a.startTime - b.startTime);
  }, [bookings, activeMemberId]);

  const myOffers = useMemo(() => {
    return offers.filter((o) => o.mentorId === activeMemberId);
  }, [offers, activeMemberId]);

  const handleAddSlot = (customTs) => {
    setFormError(null);
    const ts = typeof customTs === 'number' ? customTs : new Date(slotInput).getTime();
    if (!Number.isFinite(ts)) {
      setFormError('Please select a valid date and time for the slot.');
      return;
    }
    if (ts <= Date.now()) {
      setFormError('Time slots must be strictly in the future.');
      return;
    }
    const durationMs = Number(duration) * 60 * 1000;
    const overlaps = slots.some(
      (existing) => Math.abs(existing - ts) < durationMs
    );
    if (overlaps) {
      setFormError('This slot overlaps with another slot you already added.');
      return;
    }
    setSlots((prev) => [...prev, ts].sort((a, b) => a - b));
  };

  const handleRemoveSlot = (ts) => {
    setSlots((prev) => prev.filter((item) => item !== ts));
  };

  const handleCreateOffer = (e) => {
    e.preventDefault();
    setFormError(null);
    const res = publishOffer({
      title,
      description,
      category,
      level,
      duration,
      creditCost,
      slotStartTimes: slots,
    });
    if (!res.ok) {
      setFormError(res.error);
      return;
    }
    setTitle('');
    setDescription('');
    setSlots([]);
  };

  const handleCompleteBooking = (bookingId) => {
    setActionError(null);
    const res = markSessionCompleted(bookingId);
    if (!res.ok) {
      setActionError(res.error);
    }
  };

  const handleViewAsLearner = (learnerId) => {
    setActiveMember(learnerId);
    if (onNavigate) onNavigate('sessions');
  };

  return (
    <div className="space-y-6">
      <SectorHeader
        eyebrow="SECTOR 04 // MENTOR OPERATIONS"
        title="MENTOR DESK"
        complexityBadge="Incoming Sort: O(B log B) • Gate: now >= start"
      />

      <div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
          Publish new skill offers with future time slots and complete incoming learner sessions to
          earn credits.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Create New Offer Form */}
        <section className="lg:col-span-5 glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-black/10 dark:border-white/[0.08] pb-3">
            <PlusCircle className="h-5 w-5 text-violet-500" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-zinc-100">
              Create New Skill Offer
            </h3>
          </div>

          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-200"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleCreateOffer} className="space-y-3.5">
            <div>
              <label
                htmlFor="offer-title"
                className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1"
              >
                Skill Title
              </label>
              <input
                id="offer-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., System Design & Caching Patterns"
                className="w-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#09090B]/70 px-3 py-2 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="offer-description"
                className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1"
              >
                Session Summary (Optional)
              </label>
              <textarea
                id="offer-description"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What learners will practice or build during the session..."
                className="w-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#09090B]/70 px-3 py-2 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-category"
                  className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1"
                >
                  Category
                </label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#09090B]/70 px-3 py-2 text-sm text-slate-900 dark:text-zinc-100 focus:border-violet-500 focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-level"
                  className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1"
                >
                  Level
                </label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#09090B]/70 px-3 py-2 text-sm text-slate-900 dark:text-zinc-100 focus:border-violet-500 focus:outline-none"
                >
                  {LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-duration"
                  className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1"
                >
                  Duration
                </label>
                <select
                  id="offer-duration"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#09090B]/70 px-3 py-2 text-sm text-slate-900 dark:text-zinc-100 focus:border-violet-500 focus:outline-none"
                >
                  {ALLOWED_DURATIONS.map((d) => (
                    <option key={d} value={d}>
                      {d} minutes
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-cost"
                  className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1"
                >
                  Credit Cost (1–5)
                </label>
                <select
                  id="offer-cost"
                  value={creditCost}
                  onChange={(e) => setCreditCost(Number(e.target.value))}
                  className="w-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#09090B]/70 px-3 py-2 text-sm text-slate-900 dark:text-zinc-100 focus:border-violet-500 focus:outline-none"
                >
                  {[1, 2, 3, 4, 5].map((cr) => (
                    <option key={cr} value={cr}>
                      {cr} credit{cr === 1 ? '' : 's'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Dynamic Time Slot Picker */}
            <div className="rounded-xl border border-black/10 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] p-3 space-y-2.5">
              <label
                htmlFor="offer-slot-picker"
                className="block text-xs font-semibold text-slate-700 dark:text-zinc-300"
              >
                Time Slots (at least 1 future slot required)
              </label>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="offer-slot-picker"
                  type="datetime-local"
                  value={slotInput}
                  onChange={(e) => setSlotInput(e.target.value)}
                  className="flex-1 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#09090B]/80 px-3 py-1.5 text-xs text-slate-900 dark:text-zinc-100 focus:border-violet-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleAddSlot()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/25 transition"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  <span>Add Slot</span>
                </button>
              </div>

              {/* Quick Slot Presets */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-slate-500 dark:text-zinc-400">Quick add:</span>
                {[
                  { label: '+3h', offsetMs: 3 * 60 * 60 * 1000 },
                  { label: '+24h', offsetMs: 24 * 60 * 60 * 1000 },
                  { label: '+48h', offsetMs: 48 * 60 * 60 * 1000 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handleAddSlot(Date.now() + preset.offsetMs)}
                    className="rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-white/5 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-zinc-300 hover:border-violet-500/40 transition"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {slots.length === 0 ? (
                <p className="text-[11px] text-amber-600 dark:text-amber-400">
                  No time slots added yet. Add at least 1 future slot to publish.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {slots.map((ts) => (
                    <li
                      key={ts}
                      className="flex items-center justify-between rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-[#09090B]/60 px-2.5 py-1.5 text-xs"
                    >
                      <span className="font-mono-tabular text-slate-800 dark:text-zinc-200">
                        {formatDateTime(ts)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(ts)}
                        aria-label={`Remove slot ${formatDateTime(ts)}`}
                        className="text-rose-500 hover:text-rose-400 p-0.5"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-600/20 hover:brightness-110 transition"
            >
              Publish Skill Offer
            </button>
          </form>
        </section>

        {/* Incoming Bookings Table + Published Offers Summary */}
        <div className="lg:col-span-7 space-y-6">
          <section className="glass-card rounded-2xl overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 dark:border-white/[0.08] px-5 py-4">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-cyan-500" />
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-zinc-100">
                  Incoming Bookings (Sorted by Start Time)
                </h3>
              </div>
              <span className="text-xs font-mono-tabular text-slate-500 dark:text-zinc-400">
                {incomingBookings.length} total
              </span>
            </div>

            {actionError && (
              <div
                role="alert"
                className="m-4 mb-0 flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-200"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
                <span>{actionError}</span>
              </div>
            )}

            {incomingBookings.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500 dark:text-zinc-400">
                No learners have booked your offers yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-black/10 dark:border-white/[0.08] bg-slate-50/80 dark:bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    <tr>
                      <th className="px-4 py-3">Booking</th>
                      <th className="px-4 py-3">Skill &amp; Learner</th>
                      <th className="px-4 py-3">Start &amp; Live Timer</th>
                      <th className="px-4 py-3">Credits</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 dark:divide-white/[0.06]">
                    {incomingBookings.map((booking) => {
                      const learner = memberById.get(booking.learnerId);
                      const hasStarted = now >= booking.startTime;
                      const isBooked = booking.status === 'Booked';

                      return (
                        <tr
                          key={booking.id}
                          className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition"
                        >
                          <td className="px-4 py-3.5 font-mono-tabular font-semibold text-slate-800 dark:text-zinc-200 whitespace-nowrap">
                            {booking.id}
                          </td>
                          <td className="px-4 py-3.5 space-y-1">
                            <div className="font-semibold text-slate-900 dark:text-zinc-100">
                              {booking.offerTitle}
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-zinc-400">
                              <span>Learner: {learner?.name}</span>
                              {learner && (
                                <button
                                  type="button"
                                  onClick={() => handleViewAsLearner(learner.id)}
                                  className="inline-flex items-center gap-1 rounded-md border border-black/10 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.04] px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:text-zinc-300 hover:border-violet-500/40 hover:text-violet-600 dark:hover:text-violet-300 transition"
                                >
                                  <span>View as {learner.name}</span>
                                  <ArrowRight className="h-2.5 w-2.5" />
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap space-y-1">
                            <div className="font-mono-tabular text-xs text-slate-700 dark:text-zinc-200">
                              {formatDateTime(booking.startTime)}
                            </div>
                            {isBooked && (
                              <CountdownPill
                                startTime={booking.startTime}
                                now={now}
                                compact
                              />
                            )}
                          </td>
                          <td className="px-4 py-3.5 font-mono-tabular font-bold text-cyan-600 dark:text-cyan-400 whitespace-nowrap">
                            +{booking.creditCost} cr
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                                booking.status === 'Booked'
                                  ? 'border-cyan-500/35 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                                  : booking.status === 'Completed'
                                  ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : 'border-rose-500/35 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                              }`}
                            >
                              {booking.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            {isBooked ? (
                              <button
                                type="button"
                                onClick={() => handleCompleteBooking(booking.id)}
                                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                                  hasStarted
                                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                                    : 'border border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20'
                                }`}
                              >
                                {hasStarted ? (
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                ) : (
                                  <Clock className="h-3.5 w-3.5" />
                                )}
                                <span>Mark Completed</span>
                              </button>
                            ) : (
                              <span className="text-xs text-slate-400 dark:text-zinc-500">
                                {booking.status === 'Completed' ? 'Credited' : 'Cancelled'}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Active Mentor's Published Offers */}
          <section className="glass-card rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-zinc-100">
              Your Published Offers ({myOffers.length})
            </h3>
            {myOffers.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                You haven&apos;t published any skill offers yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {myOffers.map((offer) => {
                  const openFuture = offer.slots.filter(
                    (s) => !s.isBooked && s.startTime > now
                  ).length;
                  return (
                    <div
                      key={offer.id}
                      className="rounded-xl border border-black/10 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate">
                          {offer.title}
                        </span>
                        <span className="font-mono-tabular text-xs font-bold text-cyan-600 dark:text-cyan-400">
                          {offer.creditCost} cr
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
                        {offer.category} • {offer.level} • {offer.duration}m •{' '}
                        <span className="text-cyan-600 dark:text-cyan-300 font-medium">
                          {openFuture} open / {offer.slots.length} total slots
                        </span>
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
