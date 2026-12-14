import { useState, useEffect } from 'react';

/**
 * Lightweight 1-second interval clock hook for live session countdowns
 * and real-time 2-hour refund window indicators.
 */
export function useLiveClock(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(Date.now());
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  return now;
}
