import { useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Gauge,
  Pause,
  Play,
  Server,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  HardDrive,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useGalaxyStore } from '@/store/useGalaxyStore';
import { useMonitoringStore, type TrafficProfile } from '@/store/useMonitoringStore';

const PROFILES: TrafficProfile[] = ['low', 'normal', 'spike'];

export function MonitoringPanel() {
  const { t } = useTranslation();
  const language = useGalaxyStore((s) => s.language);
  const selectNode = useGalaxyStore((s) => s.selectNode);

  const trafficProfile = useMonitoringStore((s) => s.trafficProfile);
  const isLive = useMonitoringStore((s) => s.isLive);
  const requestsPerSec = useMonitoringStore((s) => s.requestsPerSec);
  const p95LatencyMs = useMonitoringStore((s) => s.p95LatencyMs);
  const errorRatePercent = useMonitoringStore((s) => s.errorRatePercent);
  const rpsHistory = useMonitoringStore((s) => s.rpsHistory);
  const servers = useMonitoringStore((s) => s.servers);
  const alerts = useMonitoringStore((s) => s.alerts);
  const degradedNodeId = useMonitoringStore((s) => s.degradedNodeId);

  const setTrafficProfile = useMonitoringStore((s) => s.setTrafficProfile);
  const toggleLive = useMonitoringStore((s) => s.toggleLive);
  const toggleNodeDegradation = useMonitoringStore((s) => s.toggleNodeDegradation);
  const tickMetrics = useMonitoringStore((s) => s.tickMetrics);

  useEffect(() => {
    if (!isLive) return;
    const id = window.setInterval(tickMetrics, 1500);
    return () => window.clearInterval(id);
  }, [isLive, tickMetrics]);

  const maxRps = Math.max(500, ...rpsHistory);

  return (
    <motion.aside
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed top-20 right-4 bottom-4 z-20 w-[calc(100vw-2rem)] sm:w-[410px] xl:w-[450px] hud-panel rounded-2xl flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 border-b border-space-border/80 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Gauge className="w-5 h-5 text-xroad-green" />
            <h2 className="font-display font-bold text-base text-white">
              {t('monitoring.title')}
            </h2>
          </div>
          <button
            type="button"
            onClick={toggleLive}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold flex items-center gap-1.5 ${
              isLive
                ? 'bg-xroad-green/15 border-xroad-green/60 text-xroad-green'
                : 'bg-space-deep border-space-border text-slate-400'
            }`}
          >
            {isLive ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{isLive ? t('monitoring.live') : t('monitoring.paused')}</span>
          </button>
        </div>
        <p className="text-xs text-slate-400">{t('monitoring.subtitle')}</p>

        {/* Traffic Load Controls */}
        <div className="grid grid-cols-3 gap-1.5">
          {PROFILES.map((prof) => {
            const active = trafficProfile === prof;
            return (
              <button
                key={prof}
                type="button"
                onClick={() => setTrafficProfile(prof)}
                className={`py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                  active
                    ? 'bg-xroad-cyan/20 border-xroad-cyan text-xroad-cyan'
                    : 'bg-space-deep/70 border-space-border text-slate-300 hover:border-slate-500'
                }`}
              >
                {t(`monitoring.${prof}`)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
        {/* Operational Monitoring KPIs */}
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-xroad-cyan mb-2">
            {t('monitoring.operationalTitle')}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="p-3 rounded-xl bg-space-deep/80 border border-space-border">
              <div className="text-[10px] font-mono text-slate-400 uppercase">
                {t('monitoring.rps')}
              </div>
              <div className="text-xl font-display font-bold text-xroad-cyan mt-0.5">
                {requestsPerSec}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-space-deep/80 border border-space-border">
              <div className="text-[10px] font-mono text-slate-400 uppercase">
                {t('monitoring.p95')}
              </div>
              <div
                className={`text-xl font-display font-bold mt-0.5 ${
                  p95LatencyMs > 150 ? 'text-xroad-red' : 'text-xroad-green'
                }`}
              >
                {p95LatencyMs}ms
              </div>
            </div>
            <div className="p-3 rounded-xl bg-space-deep/80 border border-space-border">
              <div className="text-[10px] font-mono text-slate-400 uppercase">
                {t('monitoring.errorRate')}
              </div>
              <div
                className={`text-xl font-display font-bold mt-0.5 ${
                  errorRatePercent > 2 ? 'text-xroad-red' : 'text-white'
                }`}
              >
                {errorRatePercent}%
              </div>
            </div>
          </div>

          {/* Live Sparkline Bars */}
          <div className="mt-2.5 p-3 rounded-xl bg-space-black/80 border border-space-border">
            <div className="flex items-end gap-1.5 h-16">
              {rpsHistory.map((val, idx) => {
                const heightPct = Math.max(12, Math.round((val / maxRps) * 100));
                return (
                  <div
                    key={idx}
                    className="flex-1 rounded-t transition-all duration-300"
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: degradedNodeId
                        ? '#FF4B4B'
                        : trafficProfile === 'spike'
                          ? '#00C8FF'
                          : '#00D26A',
                      opacity: 0.45 + (idx / rpsHistory.length) * 0.55,
                    }}
                    title={`${val} req/s`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Active Alerts */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            {t('monitoring.activeAlerts')}
          </div>
          {alerts.length === 0 ? (
            <div className="p-3 rounded-xl bg-xroad-green/10 border border-xroad-green/35 flex items-center gap-2 text-xs text-xroad-green">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{t('monitoring.noAlerts')}</span>
            </div>
          ) : (
            alerts.map((alert) => (
              <button
                key={alert.id}
                type="button"
                onClick={() => selectNode(alert.nodeId)}
                className="w-full text-left p-3 rounded-xl bg-xroad-red/15 border border-xroad-red flex items-start gap-2 text-xs text-red-200 hover:bg-xroad-red/20 transition-colors"
              >
                <AlertTriangle className="w-4 h-4 text-xroad-red shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">{alert.title[language]}</div>
                  <div className="text-[10px] font-mono text-red-300 mt-0.5">
                    {alert.timestamp} · {alert.nodeId}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Environmental Monitoring (Host Health) */}
        <div className="space-y-2">
          <div className="text-[11px] font-mono uppercase tracking-wider text-xroad-cyan">
            {t('monitoring.environmentalTitle')}
          </div>
          {servers.map((srv) => {
            const isDegraded = srv.status === 'critical';
            return (
              <div
                key={srv.nodeId}
                className={`p-3 rounded-xl border space-y-2 ${
                  isDegraded
                    ? 'bg-xroad-red/12 border-xroad-red/60'
                    : 'bg-space-deep/75 border-space-border'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => selectNode(srv.nodeId)}
                    className="flex items-center gap-2 min-w-0 text-left"
                  >
                    <Server
                      className={`w-4 h-4 shrink-0 ${
                        isDegraded ? 'text-xroad-red' : 'text-xroad-green'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-display font-semibold text-white truncate">
                        {srv.hostname}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">
                        X-Road v{srv.xroadVersion}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleNodeDegradation(srv.nodeId)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-mono font-semibold border shrink-0 ${
                      isDegraded
                        ? 'bg-xroad-green/15 border-xroad-green text-xroad-green'
                        : 'bg-xroad-red/15 border-xroad-red/50 text-xroad-red hover:bg-xroad-red/25'
                    }`}
                  >
                    {isDegraded ? t('monitoring.clearAlert') : t('monitoring.simulateAlert')}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
                  <div className="flex items-center gap-1 text-slate-300">
                    <Cpu className="w-3 h-3 text-xroad-cyan" />
                    <span>CPU {srv.cpuPercent}%</span>
                  </div>
                  <div className="text-slate-300">RAM {srv.memoryPercent}%</div>
                  <div className="flex items-center gap-1 text-slate-300">
                    <HardDrive className="w-3 h-3 text-xroad-purple" />
                    <span>Log {srv.messageLogDiskPercent}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.aside>
  );
}
