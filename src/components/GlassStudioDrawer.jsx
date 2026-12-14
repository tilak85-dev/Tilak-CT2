import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sliders,
  X,
  Sparkles,
  RotateCcw,
  Droplets,
  Palette,
  Box,
  Sun,
  Moon,
} from 'lucide-react';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import {
  COLOR_THEMES,
  DEFAULT_VISUAL_PREFS,
  GLASS_PRESETS,
  applyVisualPrefsToRoot,
} from '../utils/visualThemes';

export default function GlassStudioDrawer({ isOpen, onClose }) {
  const theme = useSkillSwapStore((s) => s.theme);
  const toggleTheme = useSkillSwapStore((s) => s.toggleTheme);
  const visualPrefs = useSkillSwapStore(
    (s) => s.visualPrefs || DEFAULT_VISUAL_PREFS
  );
  const updateVisualPrefs = useSkillSwapStore((s) => s.updateVisualPrefs);
  const resetVisualPrefs = useSkillSwapStore((s) => s.resetVisualPrefs);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleOpacityChange = (val) => {
    const next = Number(val);
    applyVisualPrefsToRoot(
      { ...visualPrefs, glassOpacity: next },
      theme === 'light' ? 'light' : 'dark'
    );
    updateVisualPrefs({ glassOpacity: next });
  };

  const handleBlurChange = (val) => {
    const next = Number(val);
    applyVisualPrefsToRoot(
      { ...visualPrefs, glassBlur: next },
      theme === 'light' ? 'light' : 'dark'
    );
    updateVisualPrefs({ glassBlur: next });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="glass-studio-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />

          {/* Floating Control Drawer */}
          <motion.aside
            initial={{ opacity: 0, x: 36 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 36 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="relative z-10 m-3 sm:m-4 w-full max-w-sm rounded-xl glass-card flex flex-col max-h-[calc(100vh-1.5rem)] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-white shadow"
                  style={{
                    background:
                      'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                  }}
                >
                  <Sliders className="h-4 w-4" />
                </div>
                <div>
                  <h2
                    id="glass-studio-title"
                    className="font-condensed text-lg font-extrabold uppercase tracking-wide text-slate-900 dark:text-white leading-none"
                  >
                    Glass &amp; Theme Studio
                  </h2>
                  <p className="font-mono-tabular text-[10px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 mt-1">
                    LIVE CSS VARIABLE ENGINE // 60FPS
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Glass Studio"
                className="rounded-lg border border-black/10 dark:border-white/10 p-1.5 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Sliders */}
              <div className="space-y-4 rounded-lg border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.02] p-3.5">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <label
                      htmlFor="glass-opacity-slider"
                      className="font-semibold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5"
                    >
                      <Droplets className="h-3.5 w-3.5" style={{ color: 'var(--accent-secondary)' }} />
                      Glass Transparency
                    </label>
                    <span className="font-mono-tabular font-bold text-slate-900 dark:text-white">
                      {visualPrefs.glassOpacity}%
                    </span>
                  </div>
                  <input
                    id="glass-opacity-slider"
                    type="range"
                    min="15"
                    max="90"
                    step="1"
                    value={visualPrefs.glassOpacity}
                    onChange={(e) => handleOpacityChange(e.target.value)}
                    className="chrono-slider w-full"
                  />
                  <div className="flex justify-between font-mono-tabular text-[10px] text-slate-500 dark:text-zinc-500 mt-1">
                    <span>15% Clear</span>
                    <span>90% Solid</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <label
                      htmlFor="glass-blur-slider"
                      className="font-semibold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5"
                    >
                      <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
                      Frost Blur
                    </label>
                    <span className="font-mono-tabular font-bold text-slate-900 dark:text-white">
                      {visualPrefs.glassBlur}px
                    </span>
                  </div>
                  <input
                    id="glass-blur-slider"
                    type="range"
                    min="0"
                    max="32"
                    step="1"
                    value={visualPrefs.glassBlur}
                    onChange={(e) => handleBlurChange(e.target.value)}
                    className="chrono-slider w-full"
                  />
                  <div className="flex justify-between font-mono-tabular text-[10px] text-slate-500 dark:text-zinc-500 mt-1">
                    <span>0px Sharp</span>
                    <span>32px Frosted</span>
                  </div>
                </div>
              </div>

              {/* 3 Instant Glass Presets */}
              <div>
                <div className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2">
                  Instant Glass Presets
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {GLASS_PRESETS.map((preset) => {
                    const isActive =
                      visualPrefs.glassOpacity === preset.opacity &&
                      visualPrefs.glassBlur === preset.blur;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          updateVisualPrefs({
                            glassOpacity: preset.opacity,
                            glassBlur: preset.blur,
                          })
                        }
                        className={`rounded-lg border p-2.5 text-left transition ${
                          isActive
                            ? 'theme-accent-border theme-accent-tint text-slate-900 dark:text-white'
                            : 'border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] text-slate-700 dark:text-zinc-300 hover:border-white/25'
                        }`}
                      >
                        <div className="text-xs font-bold leading-tight">{preset.name}</div>
                        <div className="font-mono-tabular text-[10px] text-slate-500 dark:text-zinc-400 mt-1">
                          {preset.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 6 Page-Wide Color Themes */}
              <div>
                <div className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2 flex items-center gap-1.5">
                  <Palette className="h-3.5 w-3.5" />
                  Page-Wide Color Themes (6)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {COLOR_THEMES.map((item) => {
                    const isActive = visualPrefs.colorThemeId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => updateVisualPrefs({ colorThemeId: item.id })}
                        className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition ${
                          isActive
                            ? 'theme-accent-border theme-accent-tint text-slate-900 dark:text-white shadow-sm'
                            : 'border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] text-slate-700 dark:text-zinc-300 hover:border-white/25'
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-sm shrink-0 ring-1 ring-white/30"
                          style={{
                            background: `linear-gradient(135deg, ${item.primary}, ${item.secondary})`,
                          }}
                        />
                        <span className="text-xs font-semibold truncate">{item.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Visual Toggles */}
              <div className="space-y-2">
                <div className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Visual &amp; Atmosphere Toggles
                </div>

                <button
                  type="button"
                  onClick={() =>
                    updateVisualPrefs({ auroraEnabled: !visualPrefs.auroraEnabled })
                  }
                  className="flex w-full items-center justify-between rounded-lg border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] px-3.5 py-2.5 text-left"
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4" style={{ color: 'var(--accent-secondary)' }} />
                    <span className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                      Ambient Aurora Orbs
                    </span>
                  </div>
                  <span
                    className={`rounded px-2 py-0.5 font-mono-tabular text-[10px] font-bold ${
                      visualPrefs.auroraEnabled
                        ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                        : 'bg-zinc-500/20 text-zinc-500'
                    }`}
                  >
                    {visualPrefs.auroraEnabled ? 'ON' : 'OFF'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => updateVisualPrefs({ tiltEnabled: !visualPrefs.tiltEnabled })}
                  className="flex w-full items-center justify-between rounded-lg border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] px-3.5 py-2.5 text-left"
                >
                  <div className="flex items-center gap-2">
                    <Box className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
                    <span className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                      3D Card Tilt (±4°)
                    </span>
                  </div>
                  <span
                    className={`rounded px-2 py-0.5 font-mono-tabular text-[10px] font-bold ${
                      visualPrefs.tiltEnabled
                        ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                        : 'bg-zinc-500/20 text-zinc-500'
                    }`}
                  >
                    {visualPrefs.tiltEnabled ? 'ON' : 'OFF'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={toggleTheme}
                  className="flex w-full items-center justify-between rounded-lg border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] px-3.5 py-2.5 text-left"
                >
                  <div className="flex items-center gap-2">
                    {theme === 'dark' ? (
                      <Moon className="h-4 w-4 text-indigo-400" />
                    ) : (
                      <Sun className="h-4 w-4 text-amber-500" />
                    )}
                    <span className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                      Surface Polarity
                    </span>
                  </div>
                  <span className="font-mono-tabular text-[10px] font-bold uppercase text-slate-600 dark:text-zinc-300">
                    {theme === 'dark' ? 'DARK GLASS' : 'LIGHT GLASS'}
                  </span>
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-black/10 dark:border-white/10 px-5 py-3.5 flex items-center justify-between gap-3">
              <span className="font-mono-tabular text-[10px] text-slate-500 dark:text-zinc-400">
                Persisted in localStorage
              </span>
              <button
                type="button"
                onClick={resetVisualPrefs}
                className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 dark:border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:border-rose-400/50 hover:text-rose-500 transition"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Visuals</span>
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
