import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSkillSwapStore } from '../store/useSkillSwapStore';

const PARTICLES = Array.from({ length: 24 }, (_, idx) => {
  const angle = (idx / 24) * Math.PI * 2;
  const distance = 90 + (idx % 3) * 55;
  const colors = [
    'bg-violet-400',
    'bg-cyan-400',
    'bg-emerald-400',
    'bg-amber-400',
    'bg-indigo-400',
  ];
  return {
    id: idx,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance - 30,
    rotate: (idx * 47) % 360,
    color: colors[idx % colors.length],
    size: idx % 2 === 0 ? 'h-2.5 w-2.5' : 'h-2 w-3',
  };
});

/**
 * Celebratory GPU-accelerated particle burst triggered when a mentor completes
 * a session or when a learner submits a session rating.
 */
export default function ConfettiBurst() {
  const celebrationEvent = useSkillSwapStore((s) => s.celebrationEvent);
  const [activeBurstId, setActiveBurstId] = useState(null);

  useEffect(() => {
    if (!celebrationEvent?.id) return;
    setActiveBurstId(celebrationEvent.id);
    const timer = window.setTimeout(() => {
      setActiveBurstId(null);
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [celebrationEvent?.id]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center overflow-hidden"
    >
      <AnimatePresence>
        {activeBurstId && (
          <motion.div
            key={activeBurstId}
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative"
          >
            {PARTICLES.map((p) => (
              <motion.span
                key={p.id}
                initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
                animate={{
                  x: p.x,
                  y: p.y,
                  scale: [0.6, 1.15, 0.7],
                  opacity: [1, 1, 0],
                  rotate: p.rotate,
                }}
                transition={{
                  duration: 0.95,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`absolute rounded-sm ${p.size} ${p.color} shadow-sm`}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
