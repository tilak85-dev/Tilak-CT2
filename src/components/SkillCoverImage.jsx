import { useState, useEffect } from 'react';
import { Code2, Palette, Music, Languages, BookOpen } from 'lucide-react';
import {
  CATEGORY_FALLBACK_GRADIENTS,
  getCategoryCoverImage,
} from '../utils/categoryMedia';

function CategoryIcon({ category, className }) {
  switch (category) {
    case 'Programming':
      return <Code2 className={className} />;
    case 'Design':
      return <Palette className={className} />;
    case 'Music':
      return <Music className={className} />;
    case 'Languages':
      return <Languages className={className} />;
    case 'Academics':
    default:
      return <BookOpen className={className} />;
  }
}

/**
 * Displays a curated skill cover banner with safe onError fallback
 * to a rich Obsidian/Violet/Cyan mesh gradient and category icon.
 */
export function SkillCoverImage({
  src,
  category,
  alt,
  className = 'h-36 w-full',
  imgClassName = 'group-hover:scale-105',
  children,
}) {
  const resolvedSrc = src || getCategoryCoverImage(category, 0);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [resolvedSrc]);

  const gradientClass =
    CATEGORY_FALLBACK_GRADIENTS[category] || CATEGORY_FALLBACK_GRADIENTS.Programming;

  return (
    <div className={`relative overflow-hidden bg-zinc-950 ${className}`}>
      {!hasError ? (
        <img
          src={resolvedSrc}
          alt={alt || `${category} skill cover`}
          loading="lazy"
          onError={() => setHasError(true)}
          className={`h-full w-full object-cover transition-transform duration-500 ease-out will-change-transform ${imgClassName}`}
        />
      ) : (
        <div
          className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${gradientClass} relative`}
        >
          <div className="pointer-events-none absolute -left-8 -top-8 h-28 w-28 rounded-full bg-violet-500/25 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-8 -right-8 h-28 w-28 rounded-full bg-cyan-500/20 blur-2xl" />
          <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-white/90 backdrop-blur-md shadow-lg">
            <CategoryIcon category={category} className="h-6 w-6" />
          </div>
        </div>
      )}

      {/* Subtle dark gradient scrim for crisp badge readability */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" />
      {children}
    </div>
  );
}

/**
 * Reusable member avatar with automatic fallback to gradient initials.
 */
export function MemberAvatar({ member, sizeClass = 'h-8 w-8', textClass = 'text-xs' }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [member?.avatarUrl]);

  if (member?.avatarUrl && !imgFailed) {
    return (
      <img
        src={member.avatarUrl}
        alt={member.name}
        loading="lazy"
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-full object-cover ring-2 ring-white/20 dark:ring-white/15 shrink-0`}
      />
    );
  }

  return (
    <div
      className={`flex ${sizeClass} items-center justify-center rounded-full bg-gradient-to-br ${
        member?.accent || 'from-violet-500 to-indigo-500'
      } ${textClass} font-bold text-white shrink-0 ring-2 ring-white/15`}
    >
      {member?.avatarInitials || 'SS'}
    </div>
  );
}
