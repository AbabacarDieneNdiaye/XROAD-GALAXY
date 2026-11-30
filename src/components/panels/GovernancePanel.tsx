import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Landmark,
  Compass,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  Award,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { GOVERNANCE_WORKFLOWS, LEARNING_TRACKS } from '@/data/governance';
import { useGalaxyStore } from '@/store/useGalaxyStore';
import { useGovernanceStore } from '@/store/useGovernanceStore';

type GovTab = 'workflows' | 'tracks';

export function GovernancePanel() {
  const { t } = useTranslation();
  const language = useGalaxyStore((s) => s.language);
  const setMode = useGalaxyStore((s) => s.setMode);
  const selectNode = useGalaxyStore((s) => s.selectNode);

  const activeWorkflowId = useGovernanceStore((s) => s.activeWorkflowId);
  const workflowStepIndex = useGovernanceStore((s) => s.workflowStepIndex);
  const completedWorkflowIds = useGovernanceStore((s) => s.completedWorkflowIds);
  const completedTrackStepIds = useGovernanceStore((s) => s.completedTrackStepIds);

  const selectWorkflow = useGovernanceStore((s) => s.selectWorkflow);
  const advanceWorkflowStep = useGovernanceStore((s) => s.advanceWorkflowStep);
  const resetWorkflow = useGovernanceStore((s) => s.resetWorkflow);
  const markTrackStepCompleted = useGovernanceStore((s) => s.markTrackStepCompleted);

  const [tab, setTab] = useState<GovTab>('workflows');

  const workflow = useMemo(
    () => GOVERNANCE_WORKFLOWS.find((w) => w.id === activeWorkflowId) ?? GOVERNANCE_WORKFLOWS[0],
    [activeWorkflowId]
  );

  const activeStep = workflow.steps[workflowStepIndex] ?? workflow.steps[0];
  const isWorkflowDone =
    completedWorkflowIds.includes(workflow.id) &&
    workflowStepIndex === workflow.steps.length - 1;

  return (
    <motion.aside
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed top-20 right-4 bottom-4 z-20 w-[calc(100vw-2rem)] sm:w-[410px] xl:w-[450px] hud-panel rounded-2xl flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 border-b border-space-border/80 space-y-3">
        <div className="flex items-center gap-2">
          <Landmark className="w-5 h-5 text-xroad-purple" />
          <h2 className="font-display font-bold text-base text-white">{t('governance.title')}</h2>
        </div>
        <p className="text-xs text-slate-400">{t('governance.subtitle')}</p>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-space-black/60 border border-space-border">
          {(
            [
              { id: 'workflows', icon: Landmark, label: t('governance.tabWorkflows') },
              { id: 'tracks', icon: Award, label: t('governance.tabTracks') },
            ] as const
          ).map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                tab === id
                  ? 'bg-xroad-purple/25 text-white border border-xroad-purple/60'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
        {tab === 'workflows' && (
          <>
            {/* Workflow selector */}
            <div className="grid grid-cols-3 gap-1.5">
              {GOVERNANCE_WORKFLOWS.map((wf) => {
                const active = wf.id === workflow.id;
                const done = completedWorkflowIds.includes(wf.id);
                return (
                  <button
                    key={wf.id}
                    type="button"
                    onClick={() => selectWorkflow(wf.id)}
                    className={`p-2 rounded-xl border text-center transition-all ${
                      active
                        ? 'bg-xroad-purple/25 border-xroad-purple text-white shadow-glow-purple'
                        : 'bg-space-deep/70 border-space-border text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1 font-mono text-[10px] text-xroad-cyan">
                      {done && <CheckCircle2 className="w-3 h-3 text-xroad-green" />}
                      <span>{wf.code}</span>
                    </div>
                    <div className="text-[11px] font-display font-medium truncate mt-0.5">
                      {wf.code === 'GOV-01'
                        ? t('governance.wfOnboarding')
                        : wf.code === 'GOV-02'
                          ? t('governance.wfCaRotation')
                          : t('governance.wfFederation')}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="p-3.5 rounded-xl bg-space-deep/80 border border-space-border space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-display font-bold text-sm text-white">
                  {workflow.title[language]}
                </span>
                <span className="text-[10px] font-mono text-xroad-cyan">
                  {t('governance.stepProgress', {
                    current: workflowStepIndex + 1,
                    total: workflow.steps.length,
                  })}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{workflow.summary[language]}</p>
            </div>

            {/* Active Governance Step Card */}
            <div className="p-4 rounded-xl bg-xroad-purple/12 border border-xroad-purple/50 space-y-3">
              <div className="text-[10px] font-mono uppercase tracking-wider text-xroad-cyan">
                {activeStep.actor[language]}
              </div>
              <h3 className="font-display font-bold text-sm text-white">
                {activeStep.title[language]}
              </h3>
              <p className="text-xs text-slate-200 leading-relaxed">
                {activeStep.description[language]}
              </p>

              {!isWorkflowDone ? (
                <button
                  type="button"
                  onClick={advanceWorkflowStep}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-xroad-purple to-xroad-blue hover:opacity-95 text-white font-display font-bold text-xs flex items-center justify-center gap-1.5 shadow-glow-purple transition-opacity"
                >
                  <span>{activeStep.actionButton[language]}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-xroad-green/15 border border-xroad-green/60 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-display font-bold text-xroad-green">
                    <Sparkles className="w-4 h-4" />
                    <span>{t('governance.workflowComplete')}</span>
                  </div>
                  <button
                    type="button"
                    onClick={resetWorkflow}
                    className="p-1.5 rounded-lg bg-space-black/60 border border-space-border text-slate-300 hover:text-white"
                    title={t('governance.restartWorkflow')}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {tab === 'tracks' && (
          <div className="space-y-4">
            {LEARNING_TRACKS.map((track) => {
              const doneCount = track.steps.filter((st) =>
                completedTrackStepIds.includes(st.id)
              ).length;
              return (
                <div
                  key={track.id}
                  className="p-3.5 rounded-xl bg-space-deep/80 border border-space-border space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: track.badgeColor }}
                        />
                        <h3 className="font-display font-bold text-sm text-white">
                          {track.title[language]}
                        </h3>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {track.subtitle[language]}
                      </p>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-space-black/80 border border-space-border text-xroad-cyan shrink-0">
                      {t('governance.trackCompleted', {
                        done: doneCount,
                        total: track.steps.length,
                      })}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {track.steps.map((step) => {
                      const done = completedTrackStepIds.includes(step.id);
                      return (
                        <div
                          key={step.id}
                          className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                            done
                              ? 'bg-xroad-green/10 border-xroad-green/40'
                              : 'bg-space-black/60 border-space-border/80'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-xs font-medium text-white">
                              {done && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-xroad-green shrink-0" />
                              )}
                              <span className="truncate">{step.title[language]}</span>
                            </div>
                            <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                              {step.description[language]}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              markTrackStepCompleted(step.id);
                              if (step.targetNodeId) selectNode(step.targetNodeId);
                              setMode(step.targetMode);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-xroad-blue/20 hover:bg-xroad-blue/35 border border-xroad-cyan/40 text-[10px] font-mono text-xroad-cyan shrink-0 inline-flex items-center gap-1"
                          >
                            <Compass className="w-3 h-3" />
                            <span>{t('governance.launchStep')}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </motion.aside>
  );
}
