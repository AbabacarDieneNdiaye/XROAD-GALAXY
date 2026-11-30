import { lazy, Suspense, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Orbit } from 'lucide-react';
import { TopBar } from '@/components/hud/TopBar';
import { BottomControls } from '@/components/hud/BottomControls';
import { ComponentsIndexDrawer } from '@/components/panels/ComponentsIndexDrawer';
import { useGalaxyStore } from '@/store/useGalaxyStore';

const GalaxyCanvas = lazy(() =>
  import('@/scene/GalaxyCanvas').then((m) => ({ default: m.GalaxyCanvas }))
);
const EncyclopediaPanel = lazy(() =>
  import('@/components/panels/EncyclopediaPanel').then((m) => ({ default: m.EncyclopediaPanel }))
);
const SecurityPanel = lazy(() =>
  import('@/components/panels/SecurityPanel').then((m) => ({ default: m.SecurityPanel }))
);
const FlowSimulatorPanel = lazy(() =>
  import('@/components/panels/FlowSimulatorPanel').then((m) => ({ default: m.FlowSimulatorPanel }))
);
const RequestLabPanel = lazy(() =>
  import('@/components/panels/RequestLabPanel').then((m) => ({ default: m.RequestLabPanel }))
);
const TroubleshootPanel = lazy(() =>
  import('@/components/panels/TroubleshootPanel').then((m) => ({ default: m.TroubleshootPanel }))
);
const BuilderPanel = lazy(() =>
  import('@/components/panels/BuilderPanel').then((m) => ({ default: m.BuilderPanel }))
);
const MonitoringPanel = lazy(() =>
  import('@/components/panels/MonitoringPanel').then((m) => ({ default: m.MonitoringPanel }))
);
const GovernancePanel = lazy(() =>
  import('@/components/panels/GovernancePanel').then((m) => ({ default: m.GovernancePanel }))
);
const QuizModal = lazy(() =>
  import('@/components/quiz/QuizModal').then((m) => ({ default: m.QuizModal }))
);

function SceneLoader() {
  const { t } = useTranslation();
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-space-black text-slate-300 gap-3">
      <Orbit className="w-9 h-9 text-xroad-cyan animate-spin" />
      <span className="text-xs font-mono text-xroad-cyan">{t('app.loadingScene')}</span>
    </div>
  );
}

function PanelLoader() {
  const { t } = useTranslation();
  return (
    <aside
      aria-busy="true"
      className="fixed top-20 right-4 w-[360px] hud-panel rounded-2xl p-6 text-xs font-mono text-slate-400"
    >
      {t('app.loadingPanel')}
    </aside>
  );
}

export function App() {
  const { i18n } = useTranslation();
  const mode = useGalaxyStore((s) => s.mode);
  const language = useGalaxyStore((s) => s.language);

  useEffect(() => {
    if (i18n.language !== language) {
      void i18n.changeLanguage(language);
    }
    document.documentElement.lang = language;
  }, [language, i18n]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-space-black text-slate-100">
      {/* Lazy-loaded 3D Interactive Galaxy Viewport */}
      <main className="w-full h-full">
        <Suspense fallback={<SceneLoader />}>
          <GalaxyCanvas />
        </Suspense>
      </main>

      {/* Immediate HUD */}
      <TopBar />
      <ComponentsIndexDrawer />

      {/* Lazy-loaded Mode Panels */}
      <Suspense fallback={<PanelLoader />}>
        {mode === 'explore' && <EncyclopediaPanel />}
        {mode === 'security' && <SecurityPanel />}
        {mode === 'flow' && <FlowSimulatorPanel />}
        {mode === 'request' && <RequestLabPanel />}
        {mode === 'troubleshoot' && <TroubleshootPanel />}
        {mode === 'builder' && <BuilderPanel />}
        {mode === 'monitoring' && <MonitoringPanel />}
        {mode === 'governance' && <GovernancePanel />}
        {mode === 'quiz' && <QuizModal />}
      </Suspense>

      <BottomControls />
    </div>
  );
}

export default App;
