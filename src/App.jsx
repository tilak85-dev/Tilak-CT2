import { useState, useEffect } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import CommandSidebar from './components/CommandSidebar';
import HeroBanner from './components/HeroBanner';
import SkillMarquee from './components/SkillMarquee';
import Marketplace from './components/Marketplace';
import MySessionsView from './components/MySessionsView';
import WalletView from './components/WalletView';
import MentorDeskView from './components/MentorDeskView';
import LeaderboardView from './components/LeaderboardView';
import ToastContainer from './components/ToastContainer';
import BookingModal from './components/BookingModal';
import MentorSpotlightModal from './components/MentorSpotlightModal';
import CommandPaletteModal from './components/CommandPaletteModal';
import GlassStudioDrawer from './components/GlassStudioDrawer';
import ConfettiBurst from './components/ConfettiBurst';
import AuroraBackdrop from './components/AuroraBackdrop';
import { useSkillSwapStore } from './store/useSkillSwapStore';
import { DEFAULT_VISUAL_PREFS, applyVisualPrefsToRoot } from './utils/visualThemes';

export default function App() {
  const [activeTab, setActiveTab] = useState('marketplace');
  const [selectedOfferId, setSelectedOfferId] = useState(null);
  const [inspectedMentorId, setInspectedMentorId] = useState(null);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isGlassStudioOpen, setIsGlassStudioOpen] = useState(false);
  const theme = useSkillSwapStore((s) => s.theme);
  const visualPrefs = useSkillSwapStore((s) => s.visualPrefs || DEFAULT_VISUAL_PREFS);

  useEffect(() => {
    const mode = theme === 'light' ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', mode === 'dark');
    applyVisualPrefsToRoot(visualPrefs, mode);
  }, [theme, visualPrefs]);

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col lg:flex-row">
        <AuroraBackdrop />

        {/* Persistent Left Command Sidebar (Desktop 280px / Mobile Drawer) */}
        <CommandSidebar
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          onOpenCommandPalette={() => setIsPaletteOpen(true)}
          onOpenGlassStudio={() => setIsGlassStudioOpen(true)}
        />

        {/* Right Command Workspace */}
        <div className="relative z-10 flex-1 min-w-0 flex flex-col min-h-screen">
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8 py-6">
            <HeroBanner onNavigate={setActiveTab} />
            <SkillMarquee onOpenOffer={setSelectedOfferId} />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {activeTab === 'marketplace' && (
                  <Marketplace
                    onOpenOffer={setSelectedOfferId}
                    onInspectMentor={setInspectedMentorId}
                  />
                )}
                {activeTab === 'sessions' && (
                  <MySessionsView
                    onNavigate={setActiveTab}
                    onInspectMentor={setInspectedMentorId}
                  />
                )}
                {activeTab === 'wallet' && <WalletView />}
                {activeTab === 'mentor' && <MentorDeskView onNavigate={setActiveTab} />}
                {activeTab === 'leaderboard' && (
                  <LeaderboardView onInspectMentor={setInspectedMentorId} />
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          <footer className="border-t border-black/10 dark:border-white/[0.08] bg-white/30 dark:bg-black/20 backdrop-blur-xl py-4 text-xs text-slate-600 dark:text-zinc-400">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
              <span className="font-mono-tabular">
                SKILLSWAP OS // CHRONO-GLASS COMMAND EXCHANGE
              </span>
              <span
                className="font-mono-tabular font-bold"
                style={{ color: 'var(--accent-secondary)' }}
              >
                ROLL NO: 2601010044
              </span>
            </div>
          </footer>
        </div>

        <BookingModal
          offerId={selectedOfferId}
          onClose={() => setSelectedOfferId(null)}
          onInspectMentor={setInspectedMentorId}
        />

        <MentorSpotlightModal
          mentorId={inspectedMentorId}
          onClose={() => setInspectedMentorId(null)}
          onSelectOffer={setSelectedOfferId}
        />

        <CommandPaletteModal
          isOpen={isPaletteOpen}
          onClose={() => setIsPaletteOpen(false)}
          onNavigate={setActiveTab}
          onOpenOffer={setSelectedOfferId}
        />

        <GlassStudioDrawer
          isOpen={isGlassStudioOpen}
          onClose={() => setIsGlassStudioOpen(false)}
        />

        <ConfettiBurst />
        <ToastContainer />
      </div>
    </MotionConfig>
  );
}
