export function formatDateTime(ts) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ts));
}

export function formatShortDate(ts) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(ts));
}

export function formatTimeOnly(ts) {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ts));
}

export function formatRelativeTime(ts, now = Date.now()) {
  const diffMs = ts - now;
  const absMins = Math.round(Math.abs(diffMs) / 60000);
  if (absMins < 60) {
    return diffMs >= 0 ? `in ${absMins}m` : `${absMins}m ago`;
  }
  const absHours = Math.round(absMins / 60);
  if (absHours < 48) {
    return diffMs >= 0 ? `in ${absHours}h` : `${absHours}h ago`;
  }
  const absDays = Math.round(absHours / 24);
  return diffMs >= 0 ? `in ${absDays}d` : `${absDays}d ago`;
}

export function getDayKey(ts) {
  const d = new Date(ts);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getCategoryStyles(category) {
  switch (category) {
    case 'Programming':
      return 'bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-500/30';
    case 'Languages':
      return 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30';
    case 'Music':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
    case 'Design':
      return 'bg-pink-500/15 text-pink-700 dark:text-pink-300 border-pink-500/30';
    case 'Academics':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
    default:
      return 'bg-zinc-500/15 text-zinc-600 dark:text-zinc-300 border-zinc-500/30';
  }
}

export function getLevelStyles(level) {
  switch (level) {
    case 'Beginner':
      return 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/25';
    case 'Intermediate':
      return 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border-cyan-500/25';
    case 'Advanced':
      return 'text-violet-600 dark:text-violet-400 bg-violet-500/10 border-violet-500/25';
    default:
      return 'text-zinc-500 bg-zinc-500/10 border-zinc-500/25';
  }
}
