export const GLASS_PRESETS = [
  {
    id: 'crystal',
    name: 'Crystal Clear',
    opacity: 20,
    blur: 10,
    subtitle: '20% • 10px',
  },
  {
    id: 'chrono',
    name: 'Chrono Frost',
    opacity: 46,
    blur: 20,
    subtitle: '46% • 20px',
  },
  {
    id: 'obsidian',
    name: 'Obsidian Matte',
    opacity: 80,
    blur: 28,
    subtitle: '80% • 28px',
  },
];

export const COLOR_THEMES = [
  {
    id: 'chrono-violet',
    name: 'Chrono Violet',
    primary: '#7C3AED',
    secondary: '#06B6D4',
    primaryRgb: '124, 58, 237',
    secondaryRgb: '6, 182, 212',
    orb1: 'rgba(124, 58, 237, 0.36)',
    orb2: 'rgba(6, 182, 212, 0.30)',
    orb3: 'rgba(99, 102, 241, 0.24)',
  },
  {
    id: 'emerald-matrix',
    name: 'Emerald Matrix',
    primary: '#10B981',
    secondary: '#34D399',
    primaryRgb: '16, 185, 129',
    secondaryRgb: '52, 211, 153',
    orb1: 'rgba(16, 185, 129, 0.35)',
    orb2: 'rgba(52, 211, 153, 0.28)',
    orb3: 'rgba(6, 182, 212, 0.22)',
  },
  {
    id: 'arctic-cyber',
    name: 'Arctic Cyber',
    primary: '#0EA5E9',
    secondary: '#3B82F6',
    primaryRgb: '14, 165, 233',
    secondaryRgb: '59, 130, 246',
    orb1: 'rgba(14, 165, 233, 0.36)',
    orb2: 'rgba(59, 130, 246, 0.32)',
    orb3: 'rgba(34, 211, 238, 0.24)',
  },
  {
    id: 'solar-forge',
    name: 'Solar Forge',
    primary: '#F59E0B',
    secondary: '#F43F5E',
    primaryRgb: '245, 158, 11',
    secondaryRgb: '244, 63, 94',
    orb1: 'rgba(245, 158, 11, 0.34)',
    orb2: 'rgba(244, 63, 94, 0.30)',
    orb3: 'rgba(251, 146, 60, 0.24)',
  },
  {
    id: 'neon-pulse',
    name: 'Neon Pulse',
    primary: '#D946EF',
    secondary: '#8B5CF6',
    primaryRgb: '217, 70, 239',
    secondaryRgb: '139, 92, 246',
    orb1: 'rgba(217, 70, 239, 0.35)',
    orb2: 'rgba(139, 92, 246, 0.32)',
    orb3: 'rgba(236, 72, 153, 0.22)',
  },
  {
    id: 'titanium-gold',
    name: 'Titanium Gold',
    primary: '#EAB308',
    secondary: '#94A3B8',
    primaryRgb: '234, 179, 8',
    secondaryRgb: '148, 163, 184',
    orb1: 'rgba(234, 179, 8, 0.30)',
    orb2: 'rgba(148, 163, 184, 0.28)',
    orb3: 'rgba(202, 138, 4, 0.22)',
  },
];

export const DEFAULT_VISUAL_PREFS = {
  glassOpacity: 46,
  glassBlur: 20,
  colorThemeId: 'chrono-violet',
  auroraEnabled: true,
  tiltEnabled: true,
};

export function getColorThemeById(id) {
  return COLOR_THEMES.find((t) => t.id === id) || COLOR_THEMES[0];
}

export function applyVisualPrefsToRoot(prefs = DEFAULT_VISUAL_PREFS, mode = 'dark') {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const theme = getColorThemeById(prefs.colorThemeId);
  const clampedOpacity = Math.min(90, Math.max(15, Number(prefs.glassOpacity ?? 46))) / 100;
  const clampedBlur = Math.min(32, Math.max(0, Number(prefs.glassBlur ?? 20)));

  root.style.setProperty('--glass-opacity', clampedOpacity.toFixed(2));
  root.style.setProperty('--glass-blur', `${clampedBlur}px`);
  root.style.setProperty('--glass-rgb', mode === 'light' ? '255, 255, 255' : '12, 15, 26');

  root.style.setProperty('--accent-primary', theme.primary);
  root.style.setProperty('--accent-secondary', theme.secondary);
  root.style.setProperty('--accent-primary-rgb', theme.primaryRgb);
  root.style.setProperty('--accent-secondary-rgb', theme.secondaryRgb);

  root.style.setProperty('--orb-1', theme.orb1);
  root.style.setProperty('--orb-2', theme.orb2);
  root.style.setProperty('--orb-3', theme.orb3);
}
