import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Activity,
  Video,
  Shield,
  Terminal,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FLOW_SCENARIOS } from '@/data/flows';
import { NODE_MAP } from '@/data/topology';
import { useGalaxyStore } from '@/store/useGalaxyStore';

const SPEEDS: (0.5 | 1 | 2)[] = [0.5, 1, 2];

export function FlowSimulatorPanel() {
  const { t } = useTranslation();
  const language = useGalaxyStore((s) => s.language);
  const activeScenarioId = useGalaxyStore((s) => s.activeScenarioId);
  const setActiveScenario = useGalaxyStore((s) => s.setActiveScenario);
  const flowStepIndex = useGalaxyStore((s) => s.flowStepIndex);
  const setFlowStepIndex = useGalaxyStore((s) => s.setFlowStepIndex);
  const nextFlowStep = useGalaxyStore((s) => s.nextFlowStep);
  const prevFlowStep = useGalaxyStore((s) => s.prevFlowStep);
  const isFlowPlaying = useGalaxyStore((s) => s.isFlowPlaying);
  const toggleFlowPlaying = useGalaxyStore((s) => s.toggleFlowPlaying);
  const flowSpeed = useGalaxyStore((s) => s.flowSpeed);
  const setFlowSpeed = useGalaxyStore((s) => s.setFlowSpeed);
  const followCam = useGalaxyStore((s) => s.followCam);
  const toggleFollowCam = useGalaxyStore((s) => s.toggleFollowCam);

  const scenario = useMemo(
    () => FLOW_SCENARIOS.find((s) => s.id === activeScenarioId) ?? FLOW_SCENARIOS[0],
    [activeScenarioId]
  );

  const step = scenario.steps[flowStepIndex] ?? scenario.steps[0];
  const fromNode = NODE_MAP[step.fromNodeId];
  const toNode = NODE_MAP[step.toNodeId];

  return (
    <motion.aside
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed top-20 right-4 bottom-4 z-20 w-[calc(100vw-2rem)] sm:w-[390px] xl:w-[430px] hud-panel rounded-2xl flex flex-col overflow-hidden"
    >
      {/* Header & Scenario Picker */}
      <div className="p-4 border-b border-space-border/80">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-xroad-cyan" />
            <h2 className="font-display font-bold text-base text-white">{t('flow.title')}</h2>
          </div>
          <span className="text-[11px] font-mono text-xroad-cyan">
            {t('flow.stepCounter', { current: flowStepIndex + 1, total: scenario.steps.length })}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 mt-3">
          {FLOW_SCENARIOS.map((sc) => {
            const active = sc.id === scenario.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setActiveScenario(sc.id)}
                className={`px-2 py-1.5 rounded-lg border text-xs font-display font-medium transition-all text-center ${
                  active
                    ? 'bg-xroad-blue/25 border-xroad-cyan text-white shadow-glow-blue'
                    : 'bg-space-deep/70 border-space-border text-slate-300 hover:border-slate-500'
                }`}
              >
                <span className="block font-mono text-[10px] text-xroad-cyan">{sc.protocol}</span>
                <span className="block truncate text-[11px] mt-0.5">
                  {sc.protocol === 'REST'
                    ? 'REST /r1'
                    : sc.protocol === 'SOAP'
                      ? 'SOAP 4.0'
                      : 'Global Cfg'}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-300 mt-2.5">{scenario.subtitle[language]}</p>
      </div>

      {/* Playback Controls */}
      <div className="px-4 py-3 border-b border-space-border/80 bg-space-black/45 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={prevFlowStep}
            className="p-2 rounded-lg bg-space-deep border border-space-border text-slate-200 hover:border-xroad-cyan hover:text-xroad-cyan transition-colors"
            title={t('flow.prev')}
            aria-label={t('flow.prev')}
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleFlowPlaying}
            className="px-3.5 py-2 rounded-lg bg-xroad-blue hover:bg-xroad-blue/90 text-white text-xs font-display font-semibold flex items-center gap-1.5 shadow-glow-blue transition-colors"
          >
            {isFlowPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isFlowPlaying ? t('flow.pause') : t('flow.play')}</span>
          </button>

          <button
            type="button"
            onClick={nextFlowStep}
            className="p-2 rounded-lg bg-space-deep border border-space-border text-slate-200 hover:border-xroad-cyan hover:text-xroad-cyan transition-colors"
            title={t('flow.next')}
            aria-label={t('flow.next')}
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setFlowStepIndex(0)}
            className="p-2 rounded-lg bg-space-deep border border-space-border text-slate-400 hover:text-white transition-colors"
            title={t('flow.restart')}
            aria-label={t('flow.restart')}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex rounded-lg overflow-hidden border border-space-border">
            {SPEEDS.map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setFlowSpeed(sp)}
                className={`px-2 py-1 text-[11px] font-mono ${
                  flowSpeed === sp
                    ? 'bg-xroad-cyan/20 text-xroad-cyan font-bold'
                    : 'bg-space-deep text-slate-400 hover:text-white'
                }`}
              >
                {sp}x
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleFollowCam}
            className={`px-2 py-1 rounded-lg border text-[11px] flex items-center gap-1 transition-colors ${
              followCam
                ? 'bg-xroad-cyan/20 border-xroad-cyan text-xroad-cyan'
                : 'bg-space-deep border-space-border text-slate-400 hover:text-white'
            }`}
            title={t('flow.followCam')}
          >
            <Video className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Step Timeline Dots */}
      <div className="px-4 pt-3 pb-1 flex items-center gap-1.5">
        {scenario.steps.map((s, idx) => {
          const isCurrent = idx === flowStepIndex;
          const isPast = idx < flowStepIndex;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setFlowStepIndex(idx)}
              className={`h-1.5 flex-1 rounded-full transition-all ${
                isCurrent
                  ? 'bg-xroad-cyan shadow-glow-cyan'
                  : isPast
                    ? 'bg-xroad-blue/80'
                    : 'bg-space-border hover:bg-slate-600'
              }`}
              aria-label={s.title[language]}
            />
          );
        })}
      </div>

      {/* Active Step Details */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3.5">
        <div className="flex items-center gap-2 text-[11px] font-mono">
          <span className="px-2 py-0.5 rounded bg-space-deep border border-space-border text-xroad-cyan">
            {fromNode?.code ?? step.fromNodeId}
          </span>
          <span className="text-slate-500">→</span>
          <span className="px-2 py-0.5 rounded bg-space-deep border border-space-border text-xroad-green">
            {toNode?.code ?? step.toNodeId}
          </span>
          <span
            className="ml-auto px-2 py-0.5 rounded text-[10px] font-semibold border"
            style={{
              borderColor: `${step.packetColor}70`,
              backgroundColor: `${step.packetColor}18`,
              color: step.packetColor,
            }}
          >
            {step.packetLabel}
          </span>
        </div>

        <div>
          <h3 className="font-display font-bold text-base text-white">{step.title[language]}</h3>
          <p className="text-sm text-slate-200 leading-relaxed mt-1.5">
            {step.description[language]}
          </p>
        </div>

        <div className="p-3 rounded-xl bg-xroad-blue/10 border border-xroad-blue/30">
          <div className="text-[11px] font-mono uppercase tracking-wider text-xroad-cyan mb-1">
            {t('flow.technicalNote')}
          </div>
          <p className="text-xs text-slate-200 leading-relaxed">{step.technicalDetail[language]}</p>
        </div>

        {step.headersPreview && (
          <div className="rounded-xl bg-space-black/90 border border-space-border overflow-hidden">
            <div className="px-3 py-1.5 border-b border-space-border/80 flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
              <Terminal className="w-3.5 h-3.5 text-xroad-cyan" />
              <span>{t('flow.headers')}</span>
            </div>
            <pre className="p-3 text-[11px] font-mono text-xroad-cyan/95 overflow-x-auto leading-relaxed">
              {step.headersPreview}
            </pre>
          </div>
        )}

        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-xroad-green" />
            <span>{t('flow.mechanisms')}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {step.securityMechanisms.map((mech) => (
              <span
                key={mech}
                className="px-2 py-1 rounded-md bg-xroad-green/12 border border-xroad-green/35 text-[11px] font-mono text-xroad-green"
              >
                {mech}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.aside>
  );
}
