export default function SectorHeader({ eyebrow, title, complexityBadge }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-black/10 dark:border-white/10 pb-3.5 mb-5">
      <div>
        <div className="flex items-center gap-2 font-mono-tabular text-[11px] font-bold uppercase tracking-widest text-slate-600 dark:text-zinc-400">
          <span
            className="h-3 w-1 rounded-sm"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          />
          <span>{eyebrow}</span>
        </div>
        <h2 className="font-condensed text-3xl sm:text-4xl font-extrabold uppercase tracking-wide text-slate-900 dark:text-white leading-none mt-1">
          {title}
        </h2>
      </div>

      {complexityBadge && (
        <div className="inline-flex items-center self-start sm:self-auto rounded-lg border border-black/10 dark:border-white/12 bg-black/[0.04] dark:bg-white/[0.04] px-3 py-1.5 font-mono-tabular text-[11px] font-semibold text-slate-700 dark:text-zinc-300 backdrop-blur-md">
          {complexityBadge}
        </div>
      )}
    </div>
  );
}
