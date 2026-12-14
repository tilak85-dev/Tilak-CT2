import { describe, it, expect, beforeEach } from 'vitest';
import { computeMemberBalance } from '../engine/skillSwapEngine';

// Minimal localStorage shim for Node Vitest environment
const storageMap = new Map();
globalThis.localStorage = {
  getItem: (key) => (storageMap.has(key) ? storageMap.get(key) : null),
  setItem: (key, val) => storageMap.set(key, String(val)),
  removeItem: (key) => storageMap.delete(key),
  clear: () => storageMap.clear(),
};

const { useSkillSwapStore } = await import('./useSkillSwapStore');

describe('SkillSwap Zustand Store + Persist Integration', () => {
  beforeEach(() => {
    localStorage.clear();
    useSkillSwapStore.getState().resetDemoData();
    useSkillSwapStore.getState().setTheme('dark');
  });

  it('persists active member, bookings, ratings, theme, and supports Reset Demo Data', () => {
    const store = useSkillSwapStore.getState();
    expect(store.theme).toBe('dark');
    expect(store.activeMemberId).toBe('mem-1');

    // Switch to Sora (10 credits) and book a 3-credit session
    store.setActiveMember('mem-4');
    const bookRes = useSkillSwapStore.getState().bookSlot({
      offerId: 'off-1',
      slotId: 'off-1-s3',
    });
    expect(bookRes.ok).toBe(true);
    expect(computeMemberBalance(useSkillSwapStore.getState().ledger, 'mem-4')).toBe(7);

    // Toggle theme to light
    useSkillSwapStore.getState().toggleTheme();
    expect(useSkillSwapStore.getState().theme).toBe('light');

    // Verify persisted JSON exists in localStorage
    const rawPersisted = localStorage.getItem('skillswap-obsidian-v1');
    expect(rawPersisted).toBeTruthy();
    const parsed = JSON.parse(rawPersisted);
    expect(parsed.state.activeMemberId).toBe('mem-4');
    expect(parsed.state.theme).toBe('light');
    expect(
      parsed.state.bookings.some((b) => b.id === bookRes.booking.id)
    ).toBe(true);

    // Reset Demo Data restores original seed state cleanly
    useSkillSwapStore.getState().resetDemoData();
    const afterReset = useSkillSwapStore.getState();
    expect(afterReset.activeMemberId).toBe('mem-1');
    expect(computeMemberBalance(afterReset.ledger, 'mem-4')).toBe(10);
    expect(
      afterReset.bookings.some((b) => b.id === bookRes.booking.id)
    ).toBe(false);
  });
});
