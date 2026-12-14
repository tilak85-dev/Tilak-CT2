import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { createSeedData } from '../data/seedData';
import {
  bookSession,
  cancelBooking,
  completeSession,
  createOffer,
  rateSession,
} from '../engine/skillSwapEngine';
import {
  DEFAULT_VISUAL_PREFS,
  applyVisualPrefsToRoot,
} from '../utils/visualThemes';

function applyThemeClass(theme, visualPrefs = DEFAULT_VISUAL_PREFS) {
  if (typeof document === 'undefined') return;
  const isDark = theme !== 'light';
  document.documentElement.classList.toggle('dark', isDark);
  applyVisualPrefsToRoot(visualPrefs, isDark ? 'dark' : 'light');
}

const initialDomainState = createSeedData(Date.now());
applyThemeClass('dark', DEFAULT_VISUAL_PREFS);

function extractDomainState(state) {
  return {
    members: state.members,
    offers: state.offers,
    bookings: state.bookings,
    ledger: state.ledger,
    activeMemberId: state.activeMemberId,
    nextOfferNumber: state.nextOfferNumber,
    nextBookingNumber: state.nextBookingNumber,
    nextLedgerNumber: state.nextLedgerNumber,
  };
}

export const useSkillSwapStore = create(
  persist(
    (set, get) => ({
      ...initialDomainState,
      theme: 'dark',
      visualPrefs: { ...DEFAULT_VISUAL_PREFS },
      toasts: [],
      lastCreditDelta: null,
      celebrationEvent: null,

      triggerCelebration: (label = 'Success') => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        set({ celebrationEvent: { id, label } });
      },

      pushToast: ({ type = 'info', title, message }) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        set((state) => ({
          toasts: [...state.toasts.slice(-3), { id, type, title, message }],
        }));
        if (typeof window !== 'undefined') {
          window.setTimeout(() => {
            get().dismissToast(id);
          }, 4800);
        }
      },

      dismissToast: (id) => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      },

      setTheme: (theme) => {
        applyThemeClass(theme, get().visualPrefs);
        set({ theme });
      },

      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark';
        applyThemeClass(next, get().visualPrefs);
        set({ theme: next });
      },

      updateVisualPrefs: (partial) => {
        const nextPrefs = {
          ...DEFAULT_VISUAL_PREFS,
          ...get().visualPrefs,
          ...partial,
        };
        applyVisualPrefsToRoot(nextPrefs, get().theme === 'light' ? 'light' : 'dark');
        set({ visualPrefs: nextPrefs });
      },

      resetVisualPrefs: () => {
        const fresh = { ...DEFAULT_VISUAL_PREFS };
        applyVisualPrefsToRoot(fresh, get().theme === 'light' ? 'light' : 'dark');
        set({ visualPrefs: fresh });
        get().pushToast({
          type: 'info',
          title: 'Visuals Reset',
          message: 'Restored Chrono Frost glass and Chrono Violet color theme.',
        });
      },

      setActiveMember: (memberId) => {
        const member = get().members.find((m) => m.id === memberId);
        if (!member) return;
        set({ activeMemberId: memberId, lastCreditDelta: null });
        get().pushToast({
          type: 'info',
          title: 'Member Switched',
          message: `Now viewing SkillSwap as ${member.name}.`,
        });
      },

      resetDemoData: () => {
        const fresh = createSeedData(Date.now());
        set({
          ...fresh,
          lastCreditDelta: null,
          celebrationEvent: null,
        });
        get().pushToast({
          type: 'success',
          title: 'Demo Data Reset',
          message: 'All balances, offers, bookings, and ledgers have been restored.',
        });
      },

      bookSlot: ({ offerId, slotId }) => {
        const state = get();
        const result = bookSession({
          state: extractDomainState(state),
          learnerId: state.activeMemberId,
          offerId,
          slotId,
          now: Date.now(),
        });
        if (!result.ok) {
          get().pushToast({
            type: 'error',
            title: 'Booking Blocked',
            message: result.error,
          });
          return result;
        }
        set({
          ...result.state,
          lastCreditDelta: {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            memberId: state.activeMemberId,
            delta: -result.booking.creditCost,
          },
        });
        get().pushToast({
          type: 'success',
          title: `Booking Confirmed (${result.booking.id})`,
          message: `Booked "${result.booking.offerTitle}" for ${result.booking.creditCost} credit${
            result.booking.creditCost === 1 ? '' : 's'
          }. New balance: ${result.newBalance}.`,
        });
        return result;
      },

      cancelSession: (bookingId) => {
        const state = get();
        const result = cancelBooking({
          state: extractDomainState(state),
          actorId: state.activeMemberId,
          bookingId,
          now: Date.now(),
        });
        if (!result.ok) {
          get().pushToast({
            type: 'error',
            title: 'Cancellation Blocked',
            message: result.error,
          });
          return result;
        }
        set({
          ...result.state,
          lastCreditDelta:
            result.refundAmount !== 0
              ? {
                  id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  memberId: state.activeMemberId,
                  delta: result.refundAmount,
                }
              : null,
        });
        get().pushToast({
          type: 'success',
          title: 'Session Cancelled',
          message: `${
            result.isFullRefund ? 'Full refund (>=2h notice)' : '50% refund (<2h notice)'
          }: +${result.refundAmount} credit${result.refundAmount === 1 ? '' : 's'} returned. Balance: ${
            result.newBalance
          }.`,
        });
        return result;
      },

      markSessionCompleted: (bookingId) => {
        const state = get();
        const result = completeSession({
          state: extractDomainState(state),
          mentorId: state.activeMemberId,
          bookingId,
          now: Date.now(),
        });
        if (!result.ok) {
          get().pushToast({
            type: 'error',
            title: 'Completion Blocked',
            message: result.error,
          });
          return result;
        }
        set({
          ...result.state,
          lastCreditDelta: {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            memberId: state.activeMemberId,
            delta: result.earned,
          },
          celebrationEvent: {
            id: `${Date.now()}-complete`,
            label: 'Session Completed',
          },
        });
        get().pushToast({
          type: 'success',
          title: 'Session Marked Completed',
          message: `+${result.earned} credit${
            result.earned === 1 ? '' : 's'
          } credited to your wallet. New balance: ${result.newBalance}.`,
        });
        return result;
      },

      submitSessionRating: (bookingId, rating) => {
        const state = get();
        const result = rateSession({
          state: extractDomainState(state),
          learnerId: state.activeMemberId,
          bookingId,
          rating,
          now: Date.now(),
        });
        if (!result.ok) {
          get().pushToast({
            type: 'error',
            title: 'Rating Blocked',
            message: result.error,
          });
          return result;
        }
        set({
          ...result.state,
          celebrationEvent: {
            id: `${Date.now()}-rate`,
            label: 'Rating Submitted',
          },
        });
        get().pushToast({
          type: 'success',
          title: 'Rating Submitted',
          message: `Rated ${result.rating}/5 stars. Offer average is now ${result.offerRating.averageRating} (${result.offerRating.ratingCount}).`,
        });
        return result;
      },

      publishOffer: (payload) => {
        const state = get();
        const result = createOffer({
          state: extractDomainState(state),
          mentorId: state.activeMemberId,
          ...payload,
          now: Date.now(),
        });
        if (!result.ok) {
          get().pushToast({
            type: 'error',
            title: 'Offer Rejected',
            message: result.error,
          });
          return result;
        }
        set({ ...result.state });
        get().pushToast({
          type: 'success',
          title: 'Skill Offer Published',
          message: `"${result.offer.title}" is now live in the Marketplace with ${result.offer.slots.length} open slot${
            result.offer.slots.length === 1 ? '' : 's'
          }.`,
        });
        return result;
      },
    }),
    {
      name: 'skillswap-obsidian-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        members: state.members,
        offers: state.offers,
        bookings: state.bookings,
        ledger: state.ledger,
        activeMemberId: state.activeMemberId,
        nextOfferNumber: state.nextOfferNumber,
        nextBookingNumber: state.nextBookingNumber,
        nextLedgerNumber: state.nextLedgerNumber,
        theme: state.theme,
        visualPrefs: state.visualPrefs,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          const prefs = { ...DEFAULT_VISUAL_PREFS, ...(state.visualPrefs || {}) };
          applyThemeClass(state.theme || 'dark', prefs);
        }
      },
    }
  )
);
