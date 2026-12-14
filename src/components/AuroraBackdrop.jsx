import { useSkillSwapStore } from '../store/useSkillSwapStore';

/**
 * Fixed Ambient Refraction Layer (z-0, pointer-events-none).
 * Renders 3 large, slow-drifting Aurora Orbs (blur-[130px], 22s CSS drift)
 * colored by --orb-1, --orb-2, --orb-3 over a crisp architectural micro-grid.
 */
export default function AuroraBackdrop() {
  const auroraEnabled = useSkillSwapStore(
    (s) => s.visualPrefs?.auroraEnabled !== false
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Crisp architectural micro-grid overlay */}
      <div className="absolute inset-0 glass-grid-pattern" />

      {auroraEnabled && (
        <>
          {/* Orb 1: Top-Left */}
          <div
            className="animate-orb-1 absolute -left-32 -top-28 h-[520px] w-[520px] rounded-full blur-[130px] will-change-transform"
            style={{
              background: 'radial-gradient(circle, var(--orb-1) 0%, transparent 70%)',
            }}
          />

          {/* Orb 2: Top-Right */}
          <div
            className="animate-orb-2 absolute -right-28 top-16 h-[500px] w-[500px] rounded-full blur-[130px] will-change-transform"
            style={{
              background: 'radial-gradient(circle, var(--orb-2) 0%, transparent 70%)',
            }}
          />

          {/* Orb 3: Bottom-Center */}
          <div
            className="animate-orb-3 absolute -bottom-36 left-1/3 h-[560px] w-[560px] rounded-full blur-[130px] will-change-transform"
            style={{
              background: 'radial-gradient(circle, var(--orb-3) 0%, transparent 70%)',
            }}
          />
        </>
      )}
    </div>
  );
}
