import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useSkillSwapStore } from '../store/useSkillSwapStore';

/**
 * Tactical Liquid Glass Card with spring-interpolated 3D perspective tilt (±4deg)
 * and mouse-tracking prism glare. Respects the user's Glass Studio 3D Tilt toggle.
 */
export default function SpotlightCard({
  children,
  className = '',
  asArticle = true,
  layout = false,
  tilt = true,
  ...motionProps
}) {
  const globalTiltEnabled = useSkillSwapStore(
    (s) => s.visualPrefs?.tiltEnabled !== false
  );
  const enableTilt = tilt && globalTiltEnabled;

  const cardRef = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 240, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 240, damping: 24 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [4, -4]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-4, 4]);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    el.style.setProperty('--spotlight-x', `${px}px`);
    el.style.setProperty('--spotlight-y', `${py}px`);

    if (enableTilt) {
      mouseX.set(px / rect.width - 0.5);
      mouseY.set(py / rect.height - 0.5);
    }
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const Component = asArticle ? motion.article : motion.div;

  return (
    <Component
      ref={cardRef}
      layout={layout}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        enableTilt
          ? {
              rotateX,
              rotateY,
              transformPerspective: 1000,
              transformStyle: 'preserve-3d',
            }
          : undefined
      }
      className={`group relative overflow-hidden glass-card glass-sheen will-change-transform ${className}`}
      {...motionProps}
    >
      {/* Interactive Prism Glass Glare */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(360px circle at var(--spotlight-x, 50%) var(--spotlight-y, 50%), rgba(255, 255, 255, 0.16), rgba(var(--accent-primary-rgb), 0.18) 38%, rgba(var(--accent-secondary-rgb), 0.1) 64%, transparent 82%)',
        }}
      />
      <div className="relative z-10 flex h-full flex-col">{children}</div>
    </Component>
  );
}
