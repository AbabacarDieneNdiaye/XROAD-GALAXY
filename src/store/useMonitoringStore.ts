import { create } from 'zustand';

export type TrafficProfile = 'low' | 'normal' | 'spike';

export interface ServerHealthMetric {
  nodeId: string;
  hostname: string;
  xroadVersion: string;
  cpuPercent: number;
  memoryPercent: number;
  messageLogDiskPercent: number;
  status: 'healthy' | 'degraded' | 'critical';
}

export interface MonitoringAlert {
  id: string;
  nodeId: string;
  severity: 'warn' | 'critical';
  title: { en: string; fr: string };
  timestamp: string;
}

interface MonitoringState {
  trafficProfile: TrafficProfile;
  isLive: boolean;
  requestsPerSec: number;
  p95LatencyMs: number;
  errorRatePercent: number;
  rpsHistory: number[];
  servers: ServerHealthMetric[];
  alerts: MonitoringAlert[];
  degradedNodeId: string | null;

  setTrafficProfile: (profile: TrafficProfile) => void;
  toggleLive: () => void;
  toggleNodeDegradation: (nodeId: string) => void;
  tickMetrics: () => void;
}

const INITIAL_SERVERS: ServerHealthMetric[] = [
  {
    nodeId: 'client-ss',
    hostname: 'ss-client-01.gov.galaxy',
    xroadVersion: '7.x (sim)',
    cpuPercent: 28,
    memoryPercent: 46,
    messageLogDiskPercent: 34,
    status: 'healthy',
  },
  {
    nodeId: 'provider-ss',
    hostname: 'ss-provider-01.registry.galaxy',
    xroadVersion: '7.x (sim)',
    cpuPercent: 36,
    memoryPercent: 52,
    messageLogDiskPercent: 41,
    status: 'healthy',
  },
  {
    nodeId: 'central-server',
    hostname: 'cs-01.ee-galaxy.xroad',
    xroadVersion: '7.x (sim)',
    cpuPercent: 14,
    memoryPercent: 38,
    messageLogDiskPercent: 22,
    status: 'healthy',
  },
];

export const useMonitoringStore = create<MonitoringState>((set, get) => ({
  trafficProfile: 'normal',
  isLive: true,
  requestsPerSec: 184,
  p95LatencyMs: 42,
  errorRatePercent: 0.2,
  rpsHistory: [142, 165, 178, 169, 190, 176, 188, 184, 195, 184],
  servers: INITIAL_SERVERS,
  alerts: [],
  degradedNodeId: null,

  setTrafficProfile: (trafficProfile) => {
    set({ trafficProfile });
    get().tickMetrics();
  },

  toggleLive: () => set((state) => ({ isLive: !state.isLive })),

  toggleNodeDegradation: (nodeId) => {
    const current = get().degradedNodeId;
    const nextDegraded = current === nodeId ? null : nodeId;
    const now = new Date().toTimeString().slice(0, 8);
    const alerts: MonitoringAlert[] = nextDegraded
      ? [
          {
            id: `alert-${nextDegraded}`,
            nodeId: nextDegraded,
            severity: 'critical',
            title: {
              en: `High p95 latency & mTLS timeout surge detected on ${nextDegraded}`,
              fr: `Hausse critique de latence p95 & timeouts mTLS détectés sur ${nextDegraded}`,
            },
            timestamp: now,
          },
        ]
      : [];

    set({ degradedNodeId: nextDegraded, alerts });
    get().tickMetrics();
  },

  tickMetrics: () => {
    const { trafficProfile, degradedNodeId, rpsHistory, servers } = get();
    const baseRps = trafficProfile === 'low' ? 68 : trafficProfile === 'spike' ? 460 : 185;
    const jitter = Math.round((Math.random() - 0.5) * (baseRps * 0.16));
    const nextRps = Math.max(20, baseRps + jitter);

    const baseLatency = trafficProfile === 'low' ? 28 : trafficProfile === 'spike' ? 118 : 44;
    const nextLatency =
      baseLatency + (degradedNodeId ? 195 : 0) + Math.round((Math.random() - 0.5) * 10);

    const nextErrorRate = degradedNodeId
      ? Number((6.4 + Math.random() * 2.5).toFixed(1))
      : trafficProfile === 'spike'
        ? Number((1.1 + Math.random() * 0.6).toFixed(1))
        : Number((0.1 + Math.random() * 0.3).toFixed(1));

    const updatedServers: ServerHealthMetric[] = servers.map((srv) => {
      const isDegraded = degradedNodeId === srv.nodeId;
      const loadBoost = trafficProfile === 'spike' ? 26 : trafficProfile === 'low' ? -10 : 0;
      const cpu = Math.min(
        98,
        Math.max(8, (isDegraded ? 91 : 30 + loadBoost) + Math.round((Math.random() - 0.5) * 8))
      );
      const mem = Math.min(
        95,
        Math.max(24, (isDegraded ? 86 : 46 + Math.round(loadBoost * 0.6)) + Math.round((Math.random() - 0.5) * 4))
      );
      return {
        ...srv,
        cpuPercent: cpu,
        memoryPercent: mem,
        status: isDegraded ? 'critical' : cpu > 75 ? 'degraded' : 'healthy',
      };
    });

    set({
      requestsPerSec: nextRps,
      p95LatencyMs: Math.max(12, nextLatency),
      errorRatePercent: nextErrorRate,
      rpsHistory: [...rpsHistory.slice(1), nextRps],
      servers: updatedServers,
    });
  },
}));
