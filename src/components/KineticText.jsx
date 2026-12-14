import { useEffect, useState } from 'react';
import { motion, animate } from 'framer-motion';

/**
 * Staggered kinetic word-by-word text reveal for headlines and callouts.
 */
export function KineticHeadline({ text, className = '' }) {
  const words = String(text).split(' ');

  return (
    <span className={`inline-flex flex-wrap gap-x-[0.28em] ${className}`}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{
            duration: 0.45,
            delay: idx * 0.055,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}

/**
 * Smoothly interpolates numeric KPI values with a crisp spring curve.
 */
export function AnimatedCounter({ value, suffix = '', prefix = '' }) {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    const controls = animate(displayValue, value, {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <span className="font-mono-tabular">
      {prefix}
      {displayValue}
      {suffix}
    </span>
  );
}
