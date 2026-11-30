import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { GalaxyCanvas } from '@/scene/GalaxyCanvas';
import { TopBar } from '@/components/hud/TopBar';
import { BottomControls } from '@/components/hud/BottomControls';
import { ComponentsIndexDrawer } from '@/components/panels/ComponentsIndexDrawer';
import { EncyclopediaPanel } from '@/components/panels/EncyclopediaPanel';
import { SecurityPanel } from '@/components/panels/SecurityPanel';
import { FlowSimulatorPanel } from '@/components/panels/FlowSimulatorPanel';
import { RequestLabPanel } from '@/components/panels/RequestLabPanel';
import { TroubleshootPanel } from '@/components/panels/TroubleshootPanel';
import { BuilderPanel } from '@/components/panels/BuilderPanel';
import { MonitoringPanel } from '@/components/panels/MonitoringPanel';
import { GovernancePanel } from '@/components/panels/GovernancePanel';
import { QuizModal } from '@/components/quiz/QuizModal';
import { useGalaxyStore } from '@/store/useGalaxyStore';

export function App() {
  const { i18n } = useTranslation();
  const mode = useGalaxyStore((s) => s.mode);
  const language = useGalaxyStore((s) => s.language);

  // Keep i18next synchronized with persisted Zustand language preference
  useEffect(() => {
    if (i18n.language !== language) {
      void i18n.changeLanguage(language);
    }
    document.documentElement.lang = language;
  }, [language, i18n]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-space-black text-slate-100">
      {/* 3D Interactive Galaxy Viewport */}
      <main className="w-full h-full">
        <GalaxyCanvas />
      </main>

      {/* Floating HUD */}
      <TopBar />
      <ComponentsIndexDrawer />

      {mode === 'explore' && <EncyclopediaPanel />}
      {mode === 'security' && <SecurityPanel />}
      {mode === 'flow' && <FlowSimulatorPanel />}
      {mode === 'request' && <RequestLabPanel />}
      {mode === 'troubleshoot' && <TroubleshootPanel />}
      {mode === 'builder' && <BuilderPanel />}
      {mode === 'monitoring' && <MonitoringPanel />}
      {mode === 'governance' && <GovernancePanel />}
      {mode === 'quiz' && <QuizModal />}

      <BottomControls />
    </div>
  );
}

export default App;
