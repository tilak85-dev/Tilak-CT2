import { Trophy, Star, Award, Coins, BookOpen } from 'lucide-react';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import { computeMentorLeaderboard } from '../engine/skillSwapEngine';
import { MemberAvatar } from './SkillCoverImage';
import SpotlightCard from './SpotlightCard';
import SectorHeader from './SectorHeader';

export default function LeaderboardView({ onInspectMentor }) {
  const members = useSkillSwapStore((s) => s.members);
  const offers = useSkillSwapStore((s) => s.offers);
  const bookings = useSkillSwapStore((s) => s.bookings);
  const activeMemberId = useSkillSwapStore((s) => s.activeMemberId);

  const rankings = computeMentorLeaderboard(members, offers, bookings);

  const getRankBadge = (index) => {
    if (index === 0) {
      return {
        label: '#1 Gold',
        classes: 'border-amber-400/50 bg-amber-400/15 text-amber-600 dark:text-amber-300',
        iconColor: 'text-amber-400',
      };
    }
    if (index === 1) {
      return {
        label: '#2 Silver',
        classes: 'border-slate-400/50 bg-slate-400/15 text-slate-600 dark:text-slate-300',
        iconColor: 'text-slate-300',
      };
    }
    if (index === 2) {
      return {
        label: '#3 Bronze',
        classes: 'border-orange-500/45 bg-orange-500/15 text-orange-700 dark:text-orange-300',
        iconColor: 'text-orange-400',
      };
    }
    return {
      label: `#${index + 1}`,
      classes: 'border-black/10 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-zinc-400',
      iconColor: 'text-zinc-500',
    };
  };

  return (
    <div className="space-y-6">
      <SectorHeader
        eyebrow="SECTOR 05 // RANKING MATRIX"
        title="MENTOR LEADERBOARD"
        complexityBadge="Tie-Break Rank: O(M log M)"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-400 shrink-0" />
            <span>
              Ranked by completed teaching sessions, with average learner rating as tie-breaker.
              Click any mentor to open their spotlight.
            </span>
          </p>
        </div>
      </div>

      {/* Top 3 Podium Cards with Spotlight Glow */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {rankings.slice(0, 3).map((entry, idx) => {
          const medal = getRankBadge(idx);
          const isMe = entry.member.id === activeMemberId;
          return (
            <SpotlightCard
              key={entry.member.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.06 }}
              className={`rounded-2xl p-5 glass-card-interactive ${
                idx === 0 ? 'border-amber-400/40 shadow-lg shadow-amber-500/10' : ''
              } ${isMe ? 'ring-2 ring-violet-500/60' : ''}`}
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${medal.classes}`}
                >
                  <Award className={`h-3.5 w-3.5 ${medal.iconColor}`} />
                  {medal.label}
                </span>
                {isMe && (
                  <span className="rounded-full bg-violet-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-violet-600 dark:text-violet-300">
                    You
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => onInspectMentor && onInspectMentor(entry.member.id)}
                className="flex items-center gap-3 w-full text-left group/mentor"
              >
                <MemberAvatar
                  member={entry.member}
                  sizeClass="h-11 w-11"
                  textClass="text-sm"
                />
                <div className="min-w-0">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-zinc-50 truncate group-hover/mentor:text-violet-500 transition">
                    {entry.member.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 truncate">
                    {entry.member.headline}
                  </p>
                </div>
              </button>

              <div className="mt-4 pt-3.5 border-t border-black/10 dark:border-white/[0.08] grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400">Completed</div>
                  <div className="font-mono-tabular text-base font-bold text-emerald-600 dark:text-emerald-400">
                    {entry.completedCount}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400">Avg Rating</div>
                  <div className="font-mono-tabular text-base font-bold text-amber-500 flex items-center justify-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {entry.ratedCount > 0 ? entry.averageRating : '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400">Earned</div>
                  <div className="font-mono-tabular text-base font-bold text-cyan-600 dark:text-cyan-400">
                    +{entry.totalEarned}
                  </div>
                </div>
              </div>
            </SpotlightCard>
          );
        })}
      </div>

      {/* Full Leaderboard Table */}
      <section className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-black/10 dark:border-white/[0.08] bg-slate-50/80 dark:bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              <tr>
                <th className="px-5 py-3">Rank</th>
                <th className="px-5 py-3">Mentor</th>
                <th className="px-5 py-3">Completed Sessions</th>
                <th className="px-5 py-3">Average Rating</th>
                <th className="px-5 py-3">Active Offers</th>
                <th className="px-5 py-3 text-right">Total Credits Earned</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/[0.06]">
              {rankings.map((entry, idx) => {
                const medal = getRankBadge(idx);
                const isMe = entry.member.id === activeMemberId;
                return (
                  <tr
                    key={entry.member.id}
                    className={`transition ${
                      isMe
                        ? 'bg-violet-500/10'
                        : 'hover:bg-slate-50/70 dark:hover:bg-white/[0.02]'
                    }`}
                  >
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${medal.classes}`}
                      >
                        {medal.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => onInspectMentor && onInspectMentor(entry.member.id)}
                        className="flex items-center gap-2.5 text-left group/row"
                      >
                        <MemberAvatar
                          member={entry.member}
                          sizeClass="h-8 w-8"
                          textClass="text-xs"
                        />
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-zinc-100 group-hover/row:text-violet-500 transition">
                            {entry.member.name}{' '}
                            {isMe && (
                              <span className="ml-1 text-[11px] font-semibold text-violet-500">
                                (Active)
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                            {entry.member.headline}
                          </div>
                        </div>
                      </button>
                    </td>
                    <td className="px-5 py-3.5 font-mono-tabular font-bold text-emerald-600 dark:text-emerald-400">
                      {entry.completedCount}
                    </td>
                    <td className="px-5 py-3.5 font-mono-tabular">
                      {entry.ratedCount > 0 ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {entry.averageRating} ({entry.ratedCount})
                        </span>
                      ) : (
                        <span className="text-slate-400 dark:text-zinc-500">Unrated</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-mono-tabular text-slate-700 dark:text-zinc-300">
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                        {entry.offersCount}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono-tabular font-bold text-cyan-600 dark:text-cyan-400">
                      <span className="inline-flex items-center gap-1">
                        <Coins className="h-3.5 w-3.5" />+{entry.totalEarned} cr
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
