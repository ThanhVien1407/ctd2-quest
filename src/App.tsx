import React, { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Analytics } from '@vercel/analytics/react';
import { Loader2 } from 'lucide-react';
import { LoginGate } from './components/LoginGate';
import { AdminAccessModal } from './components/admin/AdminAccessModal';
import { FloatingAiTutor } from './components/global/FloatingAiTutor';
import { SmartSelectionPopup } from './components/global/SmartSelectionPopup';
import { LeafyMascot as FoxyMascot } from './components/mascot/LeafyMascot';
import { StageMascotCompanion } from './components/mascot/StageMascotCompanion';
import { PromoVideoModal } from './components/PromoVideoModal';
import { RoadmapView } from './components/roadmap/RoadmapView';
import { TopHeaderBar, type AppActiveView } from './components/roadmap/TopHeaderBar';
import { DuelArenaStage } from './components/stages/DuelArenaStage';
import { LeaderboardStage } from './components/stages/LeaderboardStage';
import { ListeningStage } from './components/stages/ListeningStage';
import { MockExamStage } from './components/stages/MockExamStage';
import { ReadingStage } from './components/stages/ReadingStage';
import { TheoryStage } from './components/stages/TheoryStage';
import { VocabStage } from './components/stages/VocabStage';
import { WritingStage } from './components/stages/WritingStage';
import { useApp } from './context/AppContext';
import { useAuth } from './contexts/AuthContext';
import { isAccessAdmin } from './lib/supabase';
import type { MascotMood, StageId } from './types/app';

export function App() {
  const { setMascot } = useApp();
  const { user, loading } = useAuth();
  const [activeView, setActiveView] = useState<AppActiveView>('roadmap');
  const [initialNodeId, setInitialNodeId] = useState<string | undefined>(undefined);
  const [navNonce, setNavNonce] = useState(0);
  const [isPromoOpen, setIsPromoOpen] = useState(false);
  const [isAdminAccessOpen, setIsAdminAccessOpen] = useState(false);
  const canOpenAdminAccess = isAccessAdmin(user?.email);

  const handleNavigateRoadmap = useCallback(() => {
    setActiveView('roadmap');
    setInitialNodeId(undefined);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateTheory = useCallback(() => {
    setActiveView('theory');
    setInitialNodeId(undefined);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateDuel = useCallback(() => {
    setActiveView('duel');
    setInitialNodeId(undefined);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateLeaderboard = useCallback(() => {
    setActiveView('leaderboard');
    setInitialNodeId(undefined);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateStage = useCallback((stage: StageId, nodeId?: string) => {
    setActiveView(stage);
    setInitialNodeId(nodeId);
    setNavNonce((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleMascotMood = useCallback(
    (mood: MascotMood, message?: string) => {
      setMascot(mood, message);
    },
    [setMascot]
  );

  const stageKey = `${activeView}-${initialNodeId || 'root'}-${navNonce}`;
  const isLearningStage =
    activeView === 'vocab' ||
    activeView === 'listening' ||
    activeView === 'reading' ||
    activeView === 'writing' ||
    activeView === 'mock';

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-[#F0FDF9] via-white to-[#E6FAF5] text-slate-800 flex flex-col items-center justify-center p-6">
        <div className="rounded-3xl bg-[#FFF7ED] p-3 border-2 border-[#FED7AA] shadow-lg shadow-orange-100/70 mb-4">
          <FoxyMascot mood="idle" size={76} showAura />
        </div>
        <div className="text-xl font-extrabold tracking-tight text-slate-900">
          CTD2 <span className="text-[#00A884]">Quest</span>
        </div>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/90 border border-emerald-100 px-4 py-2 text-xs sm:text-sm font-bold text-[#008A6C] shadow-xs">
          <Loader2 className="w-4 h-4 animate-spin text-[#00A884]" />
          <span>Đang kiểm tra phiên đăng nhập...</span>
        </div>
        <Analytics />
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <LoginGate />
        <Analytics />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0FDF4] text-slate-800 flex flex-col overflow-x-hidden">
      <TopHeaderBar
        activeView={activeView}
        onNavigateRoadmap={handleNavigateRoadmap}
        onNavigateTheory={handleNavigateTheory}
        onNavigateDuel={handleNavigateDuel}
        onNavigateLeaderboard={handleNavigateLeaderboard}
        onNavigateStage={handleNavigateStage}
        onOpenPromoVideo={() => setIsPromoOpen(true)}
        onOpenAdminAccess={canOpenAdminAccess ? () => setIsAdminAccessOpen(true) : undefined}
      />

      <main className="flex-1 w-full">
        <AnimatePresence mode="wait">
          {activeView === 'roadmap' && (
            <motion.div
              key="roadmap-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <RoadmapView onSelectStageNode={handleNavigateStage} />
            </motion.div>
          )}

          {activeView === 'theory' && (
            <motion.div
              key="theory-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <TheoryStage
                onBackToRoadmap={handleNavigateRoadmap}
                onNavigateStage={handleNavigateStage}
              />
            </motion.div>
          )}

          {activeView === 'duel' && (
            <motion.div
              key="duel-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <DuelArenaStage
                onBackToRoadmap={handleNavigateRoadmap}
                onNavigateLeaderboard={handleNavigateLeaderboard}
              />
            </motion.div>
          )}

          {activeView === 'leaderboard' && (
            <motion.div
              key="leaderboard-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <LeaderboardStage
                onBackToRoadmap={handleNavigateRoadmap}
                onNavigateDuel={handleNavigateDuel}
              />
            </motion.div>
          )}

          {activeView === 'vocab' && (
            <motion.div
              key={stageKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <VocabStage
                initialNodeId={initialNodeId}
                onBackToRoadmap={handleNavigateRoadmap}
                onMascotMood={handleMascotMood}
              />
            </motion.div>
          )}

          {activeView === 'listening' && (
            <motion.div
              key={stageKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <ListeningStage
                initialNodeId={initialNodeId}
                onBackToRoadmap={handleNavigateRoadmap}
                onMascotMood={handleMascotMood}
              />
            </motion.div>
          )}

          {activeView === 'reading' && (
            <motion.div
              key={stageKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <ReadingStage
                initialNodeId={initialNodeId}
                onBackToRoadmap={handleNavigateRoadmap}
                onMascotMood={handleMascotMood}
              />
            </motion.div>
          )}

          {activeView === 'writing' && (
            <motion.div
              key={stageKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <WritingStage
                initialNodeId={initialNodeId}
                onBackToRoadmap={handleNavigateRoadmap}
                onMascotMood={handleMascotMood}
              />
            </motion.div>
          )}

          {activeView === 'mock' && (
            <motion.div
              key={stageKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <MockExamStage
                initialNodeId={initialNodeId}
                onBackToRoadmap={handleNavigateRoadmap}
                onMascotMood={handleMascotMood}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Transient 2.0s Top-Right pointer-events-none Mascot/XP Pill Toast */}
      <StageMascotCompanion activeStage={isLearningStage ? activeView : undefined} />

      {/* Global Widgets & Modals */}
      <SmartSelectionPopup />
      <FloatingAiTutor />
      <PromoVideoModal
        isOpen={isPromoOpen}
        onClose={() => setIsPromoOpen(false)}
        onStartNow={() => {
          setIsPromoOpen(false);
          handleNavigateRoadmap();
        }}
      />
      {canOpenAdminAccess && (
        <AdminAccessModal
          isOpen={isAdminAccessOpen}
          onClose={() => setIsAdminAccessOpen(false)}
        />
      )}
      <Analytics />
    </div>
  );
}

export default App;
