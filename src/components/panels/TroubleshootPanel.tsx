import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Terminal,
  Lightbulb,
  Wrench,
  RotateCcw,
  FileSearch,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FAILURE_SCENARIOS } from '@/data/failures';
import { useGalaxyStore } from '@/store/useGalaxyStore';
import { useTroubleshootStore } from '@/store/useTroubleshootStore';

type PanelTab = 'diagnosis' | 'logs' | 'inspector';

export function TroubleshootPanel() {
  const { t } = useTranslation();
  const language = useGalaxyStore((s) => s.language);
  const setCameraPreset = useGalaxyStore((s) => s.setCameraPreset);

  const activeIncidentId = useTroubleshootStore((s) => s.activeIncidentId);
  const viewMode = useTroubleshootStore((s) => s.viewMode);
  const revealedHints = useTroubleshootStore((s) => s.revealedHints);
  const selectedDiagnosis = useTroubleshootStore((s) => s.selectedDiagnosis);
  const remediatedMap = useTroubleshootStore((s) => s.remediatedMap);
  const solvedIncidentIds = useTroubleshootStore((s) => s.solvedIncidentIds);
  const activeHopIndex = useTroubleshootStore((s) => s.activeHopIndex);

  const selectIncident = useTroubleshootStore((s) => s.selectIncident);
  const setViewMode = useTroubleshootStore((s) => s.setViewMode);
  const revealNextHint = useTroubleshootStore((s) => s.revealNextHint);
  const submitDiagnosis = useTroubleshootStore((s) => s.submitDiagnosis);
  const applyRemediation = useTroubleshootStore((s) => s.applyRemediation);
  const resetIncident = useTroubleshootStore((s) => s.resetIncident);
  const replayTrace = useTroubleshootStore((s) => s.replayTrace);
  const setActiveHopIndex = useTroubleshootStore((s) => s.setActiveHopIndex);

  const [tab, setTab] = useState<PanelTab>('diagnosis');

  const scenario = useMemo(
    () => FAILURE_SCENARIOS.find((s) => s.id === activeIncidentId) ?? FAILURE_SCENARIOS[0],
    [activeIncidentId]
  );

  const isRemediated = Boolean(remediatedMap[scenario.id]);
  const chosenOptionId = selectedDiagnosis[scenario.id];
  const isDiagnosedCorrectly = chosenOptionId === scenario.correctDiagnosisId;
  const isDiagnosedWrong = Boolean(chosenOptionId) && !isDiagnosedCorrectly;
  const hintCount = revealedHints[scenario.id] ?? 0;
  const maxHints = scenario.hints[language].length;
  const hops = isRemediated ? scenario.recoveredHops : scenario.brokenHops;

  const showTitle = viewMode === 'guided' || isDiagnosedCorrectly || isRemediated;

  const handleSelectIncident = (id: string) => {
    setCameraPreset('global');
    selectIncident(id);
  };

  return (
    <motion.aside
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed top-20 right-4 bottom-4 z-20 w-[calc(100vw-2rem)] sm:w-[420px] xl:w-[460px] hud-panel rounded-2xl flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 border-b border-space-border/80 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-xroad-red" />
            <h2 className="font-display font-bold text-base text-white">
              {t('troubleshoot.title')}
            </h2>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-xroad-green/15 text-xroad-green border border-xroad-green/40">
            {t('troubleshoot.solvedCounter', {
              solved: solvedIncidentIds.length,
              total: FAILURE_SCENARIOS.length,
            })}
          </span>
        </div>

        {/* Incident selector pills */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {FAILURE_SCENARIOS.map((inc) => {
            const active = inc.id === scenario.id;
            const solved = solvedIncidentIds.includes(inc.id);
            const liveFixed = Boolean(remediatedMap[inc.id]);
            return (
              <button
                key={inc.id}
                type="button"
                onClick={() => handleSelectIncident(inc.id)}
                className={`py-1.5 px-1 rounded-lg border text-[11px] font-mono font-bold transition-all flex items-center justify-center gap-1 ${
                  active
                    ? liveFixed
                      ? 'bg-xroad-green/20 border-xroad-green text-xroad-green shadow-glow-green'
                      : 'bg-xroad-red/20 border-xroad-red text-white shadow-glow-red'
                    : 'bg-space-deep/70 border-space-border text-slate-300 hover:border-slate-500'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    solved || liveFixed ? 'bg-xroad-green' : 'bg-xroad-red'
                  }`}
                />
                <span>{inc.code}</span>
              </button>
            );
          })}
        </div>

        {/* Challenge vs Guided mode switch */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-space-black/60 border border-space-border">
          {(
            [
              { id: 'challenge', label: t('troubleshoot.modeChallenge') },
              { id: 'guided', label: t('troubleshoot.modeGuided') },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setViewMode(m.id)}
              className={`py-1 rounded-lg text-xs font-medium transition-colors ${
                viewMode === m.id
                  ? 'bg-xroad-blue/25 text-xroad-cyan border border-xroad-cyan/40'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="grid grid-cols-3 border-b border-space-border/80 bg-space-black/45 p-1 gap-1">
        {(
          [
            { id: 'diagnosis', icon: ShieldAlert, label: t('troubleshoot.tabDiagnosis') },
            { id: 'logs', icon: Terminal, label: t('troubleshoot.tabLogs') },
            { id: 'inspector', icon: FileSearch, label: t('troubleshoot.tabInspector') },
          ] as const
        ).map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`py-1.5 px-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
              tab === id
                ? 'bg-xroad-blue/25 text-xroad-cyan border border-xroad-cyan/40'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
        {/* Status Banner */}
        <div
          className={`p-3.5 rounded-xl border space-y-1.5 ${
            isRemediated
              ? 'bg-xroad-green/12 border-xroad-green/50'
              : 'bg-xroad-red/12 border-xroad-red/50'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                isRemediated
                  ? 'bg-xroad-green/20 text-xroad-green'
                  : 'bg-xroad-red/20 text-xroad-red'
              }`}
            >
              {isRemediated ? t('troubleshoot.remediatedBadge') : t('troubleshoot.brokenBadge')}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={replayTrace}
                className="px-2 py-0.5 rounded bg-space-black/60 border border-space-border text-[10px] font-mono text-slate-300 hover:text-xroad-cyan hover:border-xroad-cyan"
              >
                {t('troubleshoot.replay3d')}
              </button>
              <button
                type="button"
                onClick={() => resetIncident(scenario.id)}
                className="p-1 rounded bg-space-black/60 border border-space-border text-slate-400 hover:text-white"
                title={t('troubleshoot.resetIncident')}
                aria-label={t('troubleshoot.resetIncident')}
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>
          </div>

          <h3 className="font-display font-bold text-sm text-white">
            {showTitle ? `${scenario.code} — ${scenario.title[language]}` : `${scenario.code} — ${t('troubleshoot.mysteryTitle')}`}
          </h3>
          <p className="text-xs text-slate-200 leading-relaxed">{scenario.symptom[language]}</p>

          <div className="pt-1 text-[11px] font-mono">
            <span className="text-slate-400">{t('troubleshoot.errorCodeLabel')}: </span>
            <span className={isRemediated ? 'text-xroad-green line-through' : 'text-red-300'}>
              {scenario.errorCode}
            </span>
          </div>
        </div>

        {/* TAB 1: DIAGNOSIS & REMEDIATION */}
        {tab === 'diagnosis' && (
          <>
            {/* Interactive 3D Fault Trace */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                {t('troubleshoot.traceTitle')}
              </div>
              {hops.map((hop, idx) => {
                const isCurrent = idx === activeHopIndex;
                const isDenied = hop.status === 'denied';
                return (
                  <button
                    key={hop.id}
                    type="button"
                    onClick={() => setActiveHopIndex(idx)}
                    className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all flex items-center justify-between gap-2 ${
                      isCurrent
                        ? isDenied
                          ? 'bg-xroad-red/18 border-xroad-red text-white'
                          : 'bg-xroad-green/18 border-xroad-green text-white'
                        : 'bg-space-deep/60 border-space-border/80 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <span className="leading-snug">{hop.label[language]}</span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                        isDenied
                          ? 'bg-xroad-red/20 text-xroad-red'
                          : 'bg-xroad-green/20 text-xroad-green'
                      }`}
                    >
                      {hop.packetLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Progressive Hints */}
            {!isRemediated && (
              <div className="space-y-2">
                <button
                  type="button"
                  disabled={hintCount >= maxHints}
                  onClick={() => revealNextHint(scenario.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-xroad-blue/15 border border-xroad-blue/40 text-xs font-medium text-xroad-cyan hover:bg-xroad-blue/25 disabled:opacity-40 transition-colors"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>
                    {t('troubleshoot.hintButton', { used: hintCount, max: maxHints })}
                  </span>
                </button>

                {hintCount > 0 && (
                  <div className="space-y-1.5">
                    {scenario.hints[language].slice(0, hintCount).map((hint, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-xroad-blue/10 border border-xroad-cyan/30 text-xs text-slate-200"
                      >
                        💡 {hint}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Root Cause Selection */}
            <div className="space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-xroad-cyan">
                {t('troubleshoot.chooseRootCause')}
              </div>
              <div className="space-y-2">
                {scenario.diagnosisOptions.map((opt) => {
                  const isChosen = chosenOptionId === opt.id;
                  const isCorrectOpt = opt.id === scenario.correctDiagnosisId;

                  let style =
                    'bg-space-deep/70 border-space-border hover:border-xroad-cyan/60 text-slate-200';
                  if (isChosen && isCorrectOpt) {
                    style = 'bg-xroad-green/15 border-xroad-green text-white';
                  } else if (isChosen && !isCorrectOpt) {
                    style = 'bg-xroad-red/15 border-xroad-red text-white';
                  } else if (isRemediated && isCorrectOpt) {
                    style = 'bg-xroad-green/15 border-xroad-green text-white';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isRemediated}
                      onClick={() => submitDiagnosis(scenario.id, opt.id)}
                      className={`w-full text-left p-3 rounded-xl border text-xs leading-relaxed transition-all flex items-start gap-2.5 ${style}`}
                    >
                      <span className="font-mono uppercase px-1.5 py-0.5 rounded bg-space-black/70 border border-space-border text-[10px] shrink-0 mt-0.5">
                        {opt.id}
                      </span>
                      <span>{opt.text[language]}</span>
                    </button>
                  );
                })}
              </div>

              {isDiagnosedWrong && (
                <div
                  role="status"
                  aria-live="polite"
                  className="p-3 rounded-xl bg-xroad-red/10 border border-xroad-red/40 flex items-start gap-2 text-xs text-red-200"
                >
                  <XCircle className="w-4 h-4 text-xroad-red shrink-0 mt-0.5" />
                  <span>{t('troubleshoot.wrongDiagnosis')}</span>
                </div>
              )}

              {(isDiagnosedCorrectly || viewMode === 'guided') && !isRemediated && (
                <div
                  role="status"
                  aria-live="polite"
                  className="p-3.5 rounded-xl bg-xroad-green/10 border border-xroad-green/45 space-y-3"
                >
                  <div className="flex items-center gap-2 text-xs font-display font-semibold text-xroad-green">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{t('troubleshoot.correctDiagnosis')}</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {scenario.rootCauseExplanation[language]}
                  </p>
                  <button
                    type="button"
                    onClick={() => applyRemediation(scenario.id)}
                    className="w-full py-2.5 px-3 rounded-xl bg-xroad-green hover:bg-xroad-green/90 text-space-black font-display font-bold text-xs flex items-center justify-center gap-2 shadow-glow-green transition-colors"
                  >
                    <Wrench className="w-4 h-4" />
                    <span>{scenario.remediation.buttonLabel[language]}</span>
                  </button>
                </div>
              )}

              {isRemediated && (
                <div className="p-3.5 rounded-xl bg-xroad-green/15 border border-xroad-green/60 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-display font-bold text-xroad-green">
                    <Sparkles className="w-4 h-4" />
                    <span>{t('troubleshoot.verificationTitle')}</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {scenario.remediation.actionSummary[language]}
                  </p>
                  <pre className="p-2.5 rounded-lg bg-space-black/90 border border-xroad-green/35 text-[10px] font-mono text-xroad-green overflow-x-auto whitespace-pre-wrap">
                    {scenario.remediation.verificationLog}
                  </pre>
                </div>
              )}
            </div>
          </>
        )}

        {/* TAB 2: SIMULATED SYSTEM LOGS */}
        {tab === 'logs' && (
          <div className="rounded-xl bg-space-black/90 border border-space-border overflow-hidden">
            <div className="px-3 py-2 border-b border-space-border/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>{t('troubleshoot.consoleTitle')}</span>
              <span>{scenario.code}</span>
            </div>
            <div className="p-3 space-y-2 font-mono text-[11px] leading-relaxed">
              {scenario.simulatedLogs.map((entry, idx) => (
                <div key={idx} className="space-y-0.5 border-b border-space-border/40 pb-2 last:border-0">
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className="text-slate-500">{entry.timestamp}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded font-bold ${
                        entry.level === 'ERROR'
                          ? 'bg-xroad-red/20 text-xroad-red'
                          : entry.level === 'WARN'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-xroad-blue/20 text-xroad-cyan'
                      }`}
                    >
                      {entry.level}
                    </span>
                    <span className="text-slate-400 truncate">{entry.source}</span>
                  </div>
                  <div
                    className={
                      entry.level === 'ERROR'
                        ? 'text-red-300'
                        : entry.level === 'WARN'
                          ? 'text-amber-200'
                          : 'text-slate-200'
                    }
                  >
                    {entry.message}
                  </div>
                </div>
              ))}
              {isRemediated && (
                <div className="pt-2 border-t border-xroad-green/40 text-xroad-green">
                  {scenario.remediation.verificationLog}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: CERT / ACL / CONFIG INSPECTOR */}
        {tab === 'inspector' && (
          <div
            className={`p-4 rounded-xl border space-y-3 ${
              isRemediated
                ? 'bg-space-black/85 border-xroad-green/50'
                : 'bg-space-black/85 border-xroad-red/50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="font-display font-bold text-sm text-white">
                {scenario.snapshot.title}
              </div>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                  isRemediated
                    ? 'bg-xroad-green/20 text-xroad-green'
                    : 'bg-xroad-red/20 text-xroad-red'
                }`}
              >
                {isRemediated ? scenario.snapshot.statusFixed : scenario.snapshot.statusBroken}
              </span>
            </div>

            <div className="space-y-2 pt-2 border-t border-space-border/80 text-xs font-mono">
              {scenario.snapshot.fields.map((field) => (
                <div key={field.label} className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase text-slate-500">{field.label}</span>
                  <span className={isRemediated ? 'text-xroad-green' : 'text-red-200'}>
                    {isRemediated ? field.valueFixed : field.valueBroken}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.aside>
  );
}
