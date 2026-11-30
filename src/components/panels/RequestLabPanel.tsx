import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Send,
  ShieldCheck,
  ShieldAlert,
  Terminal,
  Code2,
  GitCommitHorizontal,
  CheckCircle2,
  XCircle,
  RotateCcw,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CALLER_SUBSYSTEMS, PROVIDER_SERVICES } from '@/data/requestLab';
import { useGalaxyStore } from '@/store/useGalaxyStore';
import { useRequestLabStore } from '@/store/useRequestLabStore';

type InspectorTab = 'trace' | 'request' | 'response';

export function RequestLabPanel() {
  const { t } = useTranslation();
  const language = useGalaxyStore((s) => s.language);
  const setCameraPreset = useGalaxyStore((s) => s.setCameraPreset);

  const selectedCallerId = useRequestLabStore((s) => s.selectedCallerId);
  const selectedServiceId = useRequestLabStore((s) => s.selectedServiceId);
  const paramValue = useRequestLabStore((s) => s.paramValue);
  const aclMatrix = useRequestLabStore((s) => s.aclMatrix);
  const result = useRequestLabStore((s) => s.result);
  const activeHopIndex = useRequestLabStore((s) => s.activeHopIndex);

  const setCallerId = useRequestLabStore((s) => s.setCallerId);
  const setServiceId = useRequestLabStore((s) => s.setServiceId);
  const setParamValue = useRequestLabStore((s) => s.setParamValue);
  const toggleAcl = useRequestLabStore((s) => s.toggleAcl);
  const sendRequest = useRequestLabStore((s) => s.sendRequest);
  const setActiveHopIndex = useRequestLabStore((s) => s.setActiveHopIndex);

  const [tab, setTab] = useState<InspectorTab>('trace');

  const activeCaller =
    CALLER_SUBSYSTEMS.find((c) => c.id === selectedCallerId) ?? CALLER_SUBSYSTEMS[0];
  const activeService =
    PROVIDER_SERVICES.find((s) => s.id === selectedServiceId) ?? PROVIDER_SERVICES[0];
  const isAclAllowed = (aclMatrix[activeService.id] ?? []).includes(activeCaller.id);

  const handleExecute = () => {
    setCameraPreset('global');
    sendRequest();
  };

  return (
    <motion.aside
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed top-20 right-4 bottom-4 z-20 w-[calc(100vw-2rem)] sm:w-[410px] xl:w-[450px] hud-panel rounded-2xl flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 border-b border-space-border/80">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-xroad-cyan" />
            <h2 className="font-display font-bold text-base text-white">
              {t('requestLab.title')}
            </h2>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-xroad-blue/20 text-xroad-cyan border border-xroad-cyan/30">
            V2 · S6
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-1">{t('requestLab.subtitle')}</p>
      </div>

      {/* Scrollable Builder & Results */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
        {/* Consumer Subsystem Picker */}
        <div className="space-y-1.5">
          <label
            htmlFor="req-caller-select"
            className="block text-[11px] font-mono uppercase tracking-wider text-xroad-cyan"
          >
            {t('requestLab.callerLabel')}
          </label>
          <select
            id="req-caller-select"
            value={selectedCallerId}
            onChange={(e) => setCallerId(e.target.value)}
            className="w-full rounded-xl bg-space-deep border border-space-border px-3 py-2 text-xs text-white focus:outline-none focus:border-xroad-cyan"
          >
            {CALLER_SUBSYSTEMS.map((caller) => (
              <option key={caller.id} value={caller.id} className="bg-space-deep text-white">
                {caller.name[language]} — {caller.xroadId.split('/').pop()}
              </option>
            ))}
          </select>
          <div className="text-[11px] font-mono text-slate-400 truncate px-1">
            {activeCaller.xroadId}
          </div>
        </div>

        {/* Provider Service Picker */}
        <div className="space-y-1.5">
          <label
            htmlFor="req-service-select"
            className="block text-[11px] font-mono uppercase tracking-wider text-xroad-cyan"
          >
            {t('requestLab.serviceLabel')}
          </label>
          <select
            id="req-service-select"
            value={selectedServiceId}
            onChange={(e) => setServiceId(e.target.value)}
            className="w-full rounded-xl bg-space-deep border border-space-border px-3 py-2 text-xs text-white focus:outline-none focus:border-xroad-cyan"
          >
            {PROVIDER_SERVICES.map((svc) => (
              <option key={svc.id} value={svc.id} className="bg-space-deep text-white">
                [{svc.protocol} {svc.httpMethod}] {svc.name[language]}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2 pt-1">
            <label
              htmlFor="req-param-input"
              className="text-[11px] font-mono text-slate-400 shrink-0"
            >
              {activeService.paramLabel[language]}:
            </label>
            <input
              id="req-param-input"
              type="text"
              value={paramValue}
              onChange={(e) => setParamValue(e.target.value)}
              className="flex-1 rounded-lg bg-space-black/80 border border-space-border px-2.5 py-1 text-xs font-mono text-xroad-cyan focus:outline-none focus:border-xroad-cyan"
            />
          </div>
        </div>

        {/* Dynamic Provider ACL Rule Card */}
        <div
          className={`p-3 rounded-xl border space-y-2 transition-colors ${
            isAclAllowed
              ? 'bg-xroad-green/10 border-xroad-green/45'
              : 'bg-xroad-red/10 border-xroad-red/45'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {isAclAllowed ? (
                <ShieldCheck className="w-4 h-4 text-xroad-green shrink-0" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-xroad-red shrink-0" />
              )}
              <span className="text-xs font-display font-semibold text-white">
                {t('requestLab.aclTitle')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => toggleAcl(activeService.id, activeCaller.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold border transition-colors ${
                isAclAllowed
                  ? 'bg-xroad-red/15 border-xroad-red/60 text-xroad-red hover:bg-xroad-red/25'
                  : 'bg-xroad-green/15 border-xroad-green/60 text-xroad-green hover:bg-xroad-green/25'
              }`}
            >
              {isAclAllowed ? t('requestLab.aclToggleRevoke') : t('requestLab.aclToggleGrant')}
            </button>
          </div>
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span
              className={`font-mono font-bold ${
                isAclAllowed ? 'text-xroad-green' : 'text-xroad-red'
              }`}
            >
              {isAclAllowed ? t('requestLab.aclAllowed') : t('requestLab.aclDenied')}
            </span>
            <span className="font-mono text-slate-400 truncate">{activeService.code}</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">{t('requestLab.aclHint')}</p>
        </div>

        {/* Send CTA */}
        <button
          type="button"
          onClick={handleExecute}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-xroad-blue to-xroad-cyan hover:opacity-95 text-white font-display font-bold text-sm flex items-center justify-center gap-2 shadow-glow-blue transition-opacity"
        >
          <Send className="w-4 h-4" />
          <span>{t('requestLab.sendButton')}</span>
        </button>

        {/* Results / Inspector */}
        {!result ? (
          <div className="p-4 rounded-xl bg-space-deep/60 border border-space-border text-center space-y-1.5">
            <div className="font-display font-semibold text-sm text-white">
              {t('requestLab.noResultTitle')}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t('requestLab.noResultDesc')}
            </p>
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            {/* Result Banner */}
            <div
              className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                result.aclAllowed
                  ? 'bg-xroad-green/12 border-xroad-green/50'
                  : 'bg-xroad-red/12 border-xroad-red/50'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {result.aclAllowed ? (
                  <CheckCircle2 className="w-4 h-4 text-xroad-green shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-xroad-red shrink-0" />
                )}
                <div className="min-w-0">
                  <div
                    className={`font-mono text-xs font-bold ${
                      result.aclAllowed ? 'text-xroad-green' : 'text-xroad-red'
                    }`}
                  >
                    {result.httpStatus} {result.statusText}
                  </div>
                  <div className="text-[10px] font-mono text-slate-400">
                    {t('requestLab.totalLatency')}: {result.totalLatencyMs} ms · {result.requestId}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleExecute}
                className="p-1.5 rounded-lg bg-space-black/60 border border-space-border text-slate-300 hover:text-xroad-cyan hover:border-xroad-cyan shrink-0"
                title={t('requestLab.replayButton')}
                aria-label={t('requestLab.replayButton')}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {!result.aclAllowed && (
              <div className="px-3 py-2 rounded-lg bg-xroad-red/10 border border-xroad-red/35 text-[11px] text-red-200 leading-relaxed">
                {t('requestLab.backendShielded')}
              </div>
            )}

            {/* Inspector Tabs */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-space-black/60 border border-space-border">
              {(
                [
                  { id: 'trace', icon: GitCommitHorizontal, label: t('requestLab.tabTrace') },
                  { id: 'request', icon: Code2, label: t('requestLab.tabRequest') },
                  { id: 'response', icon: Terminal, label: t('requestLab.tabResponse') },
                ] as const
              ).map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-medium flex items-center justify-center gap-1 transition-colors ${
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

            {tab === 'trace' && (
              <div className="space-y-1.5">
                {result.hops.map((hop, idx) => {
                  const isCurrent = idx === activeHopIndex;
                  const isDenied = hop.status === 'denied';
                  return (
                    <button
                      key={hop.id}
                      type="button"
                      onClick={() => setActiveHopIndex(idx)}
                      className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-start justify-between gap-2 ${
                        isCurrent
                          ? isDenied
                            ? 'bg-xroad-red/18 border-xroad-red text-white'
                            : 'bg-xroad-green/15 border-xroad-green text-white'
                          : 'bg-space-deep/60 border-space-border/80 hover:border-slate-500 text-slate-300'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                              isDenied
                                ? 'bg-xroad-red/20 text-xroad-red'
                                : 'bg-xroad-green/20 text-xroad-green'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="text-xs font-medium leading-snug">
                            {hop.label[language]}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 shrink-0 mt-0.5">
                        {hop.latencyMs}ms
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {tab === 'request' && (
              <pre className="p-3 rounded-xl bg-space-black/90 border border-space-border text-[11px] font-mono text-xroad-cyan overflow-x-auto leading-relaxed">
                {result.requestPreview}
              </pre>
            )}

            {tab === 'response' && (
              <pre
                className={`p-3 rounded-xl bg-space-black/90 border text-[11px] font-mono overflow-x-auto leading-relaxed ${
                  result.aclAllowed
                    ? 'border-xroad-green/40 text-xroad-green'
                    : 'border-xroad-red/45 text-red-300'
                }`}
              >
                {result.responsePreview}
              </pre>
            )}
          </div>
        )}
      </div>
    </motion.aside>
  );
}
