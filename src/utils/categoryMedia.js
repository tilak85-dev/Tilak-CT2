/**
 * Curated Unsplash cover images & avatar fallbacks per SkillSwap category.
 */

export const CATEGORY_COVER_IMAGES = {
  Programming: [
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=800&q=80',
  ],
  Design: [
    'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1545235617-9465d2a55698?auto=format&fit=crop&w=800&q=80',
  ],
  Music: [
    'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=800&q=80',
  ],
  Languages: [
    'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=800&q=80',
  ],
  Academics: [
    'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80',
  ],
};

export function getCategoryCoverImage(category, seedIndex = 0) {
  const pool = CATEGORY_COVER_IMAGES[category] || CATEGORY_COVER_IMAGES.Programming;
  return pool[Math.abs(seedIndex) % pool.length];
}

export const CATEGORY_FALLBACK_GRADIENTS = {
  Programming: 'from-violet-950 via-indigo-900 to-cyan-950',
  Design: 'from-fuchsia-950 via-violet-900 to-slate-900',
  Music: 'from-amber-950 via-rose-950 to-zinc-900',
  Languages: 'from-cyan-950 via-sky-900 to-indigo-950',
  Academics: 'from-emerald-950 via-teal-900 to-slate-900',
};
