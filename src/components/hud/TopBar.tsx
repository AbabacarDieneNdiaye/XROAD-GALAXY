import {
  Compass,
  ShieldCheck,
  Activity,
  Terminal,
  AlertTriangle,
  Blocks,
  Gauge,
  Landmark,
  GraduationCap,
  ListTree,
  Zap,
  Globe,
  Orbit,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { AppMode } from '@/types/xroad';
import { useGalaxyStore } from '@/store/useGalaxyStore';

const MODE_ITEMS: { id: AppMode; icon: typeof Compass; accent: string }[] = [
  { id: 'explore', icon: Compass, accent: 'text-xroad-cyan border-xroad-cyan/60 bg-xroad-cyan/15' },
  { id: 'security', icon: ShieldCheck, accent: 'text-xroad-green border-xroad-green/60 bg-xroad-green/15' },
  { id: 'flow', icon: Activity, accent: 'text-xroad-blue border-xroad-blue/60 bg-xroad-blue/20' },
  { id: 'request', icon: Terminal, accent: 'text-xroad-cyan border-xroad-blue/70 bg-xroad-blue/20' },
  { id: 'troubleshoot', icon: AlertTriangle, accent: 'text-xroad-red border-xroad-red/60 bg-xroad-red/15' },
  { id: 'builder', icon: Blocks, accent: 'text-xroad-cyan border-xroad-cyan/60 bg-xroad-blue/20' },
  { id: 'monitoring', icon: Gauge, accent: 'text-xroad-green border-xroad-green/60 bg-xroad-green/15' },
  { id: 'governance', icon: Landmark, accent: 'text-xroad-purple border-xroad-purple/60 bg-xroad-purple/20' },
  { id: 'quiz', icon: GraduationCap, accent: 'text-xroad-purple border-xroad-purple/60 bg-xroad-purple/20' },
];

export function TopBar() {
  const { t, i18n } = useTranslation();
  const mode = useGalaxyStore((s) => s.mode);
  const setMode = useGalaxyStore((s) => s.setMode);
  const language = useGalaxyStore((s) => s.language);
  const setLanguage = useGalaxyStore((s) => s.setLanguage);
  const performanceMode = useGalaxyStore((s) => s.performanceMode);
  const togglePerformanceMode = useGalaxyStore((s) => s.togglePerformanceMode);
  const indexOpen = useGalaxyStore((s) => s.indexOpen);
  const setIndexOpen = useGalaxyStore((s) => s.setIndexOpen);

  const handleToggleLanguage = () => {
    const next = language === 'fr' ? 'en' : 'fr';
    setLanguage(next);
    void i18n.changeLanguage(next);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-30 pointer-events-none px-3 sm:px-4 pt-3">
      <div className="max-w-[1680px] mx-auto flex flex-wrap items-center justify-between gap-2">
        {/* Brand */}
        <div className="pointer-events-auto hud-panel rounded-xl px-3 py-1.5 flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-xroad-blue via-xroad-cyan to-xroad-purple flex items-center justify-center shadow-glow-blue">
            <Orbit className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-display font-bold text-sm tracking-tight text-white leading-none">
                {t('app.title')}
              </h1>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-xroad-cyan/15 text-xroad-cyan border border-xroad-cyan/30">
                {t('app.version')}
              </span>
            </div>
          </div>
        </div>

        {/* Mode Switcher */}
        <nav
          aria-label="Application modes"
          className="pointer-events-auto hud-panel rounded-xl p-1 flex items-center gap-0.5 overflow-x-auto max-w-full"
        >
          {MODE_ITEMS.map(({ id, icon: Icon, accent }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                title={t(`modes.${id}`)}
                className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-display font-medium border transition-all shrink-0 ${
                  active
                    ? accent
                    : 'border-transparent text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden lg:inline">{t(`modes.${id}`)}</span>
              </button>
            );
          })}
        </nav>

        {/* Utility controls */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIndexOpen(!indexOpen)}
            className={`hud-pill rounded-xl px-2.5 py-2 text-xs font-medium flex items-center gap-1.5 transition-colors ${
              indexOpen
                ? 'border-xroad-cyan text-xroad-cyan bg-xroad-cyan/10'
                : 'text-slate-200 hover:border-slate-500'
            }`}
            title={t('hud.componentsIndex')}
          >
            <ListTree className="w-4 h-4" />
            <span className="hidden 2xl:inline">{t('hud.componentsIndex')}</span>
          </button>

          <button
            type="button"
            onClick={togglePerformanceMode}
            className={`hud-pill rounded-xl px-2.5 py-2 text-xs font-medium flex items-center gap-1.5 transition-colors ${
              performanceMode
                ? 'border-xroad-green text-xroad-green bg-xroad-green/10'
                : 'text-slate-300 hover:border-slate-500'
            }`}
            title={t('hud.performanceHint')}
          >
            <Zap className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleToggleLanguage}
            className="hud-pill rounded-xl px-2.5 py-2 text-xs font-mono font-semibold text-slate-200 hover:border-xroad-cyan/60 hover:text-xroad-cyan flex items-center gap-1 transition-colors"
            aria-label="Toggle language"
          >
            <Globe className="w-3.5 h-3.5 text-xroad-cyan" />
            <span>{language.toUpperCase()}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
