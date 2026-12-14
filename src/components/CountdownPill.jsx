import { Timer, Radio } from 'lucide-react';
import { TWO_HOURS_MS } from '../engine/skillSwapEngine';

function formatHMS(diffMs) {
  const totalSeconds = Math.max(0, Math.floor(diffMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Live countdown pill displaying HH:MM:SS and 2-hour refund window state
 * for Booked sessions in My Sessions and Mentor Desk.
 */
export default function CountdownPill({ startTime, now, compact = false }) {
  const diffMs = startTime - now;

  if (diffMs <= 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/45 bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-700 dark:text-cyan-300 animate-pulse">
        <Radio className="h-3 w-3 text-cyan-500" />
        <span>{compact ? 'Started • Ready' : 'Session Started • Ready to Complete'}</span>
      </span>
    );
  }

  const hms = formatHMS(diffMs);
  const isFullRefundWindow = diffMs >= TWO_HOURS_MS;

  if (isFullRefundWindow) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 font-mono-tabular">
        <Timer className="h-3 w-3 text-emerald-500 shrink-0" />
        <span>
          Starts in {hms} • {compact ? '100% Refund' : '100% Refund Window'}
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/45 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300 font-mono-tabular">
      <Timer className="h-3 w-3 text-amber-500 shrink-0" />
      <span>
        Starts in {hms} • &lt;2h: 50% Refund
      </span>
    </span>
  );
}
