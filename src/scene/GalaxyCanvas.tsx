import { Component, type ReactNode, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { useTranslation } from 'react-i18next';
import { FLOW_SCENARIOS } from '@/data/flows';
import { FAILURE_SCENARIOS } from '@/data/failures';
import { GOVERNANCE_WORKFLOWS } from '@/data/governance';
import { useGalaxyStore } from '@/store/useGalaxyStore';
import { useRequestLabStore } from '@/store/useRequestLabStore';
import { useTroubleshootStore } from '@/store/useTroubleshootStore';
import { getMergedTopology, useBuilderStore } from '@/store/useBuilderStore';
import { useMonitoringStore } from '@/store/useMonitoringStore';
import { useGovernanceStore } from '@/store/useGovernanceStore';
import { Starfield } from './Starfield';
import { GalaxyNodeMesh } from './GalaxyNodeMesh';
import { ConnectionArcs } from './ConnectionArcs';
import { FlowPacket } from './FlowPacket';
import { RequestPacket } from './RequestPacket';
import { TroubleshootPacket } from './TroubleshootPacket';
import { TrafficStream } from './TrafficStream';
import { CameraRig } from './CameraRig';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function Interactive2DFallback() {
  const { t } = useTranslation();
  const language = useGalaxyStore((s) => s.language);
  const selectedNodeId = useGalaxyStore((s) => s.selectedNodeId);
  const selectNode = useGalaxyStore((s) => s.selectNode);
  const customNodes = useBuilderStore((s) => s.customNodes);
  const customConnections = useBuilderStore((s) => s.customConnections);
  const federationEnabled = useBuilderStore((s) => s.federationEnabled);

  const { nodes } = useMemo(
    () => getMergedTopology(customNodes, customConnections, federationEnabled),
    [customNodes, customConnections, federationEnabled]
  );

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 pt-24 pb-24 overflow-y-auto bg-[radial-gradient(ellipse_at_top,_rgba(0,102,255,0.18),_#050A14_65%)]">
      <div className="max-w-3xl w-full hud-panel rounded-2xl p-6">
        <h2 className="text-lg font-display font-semibold text-xroad-cyan">
          {t('hud.webglFallbackTitle')}
        </h2>
        <p className="text-sm text-slate-300 mt-1 mb-5">{t('hud.webglFallbackDesc')}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {nodes.map((node) => {
            const active = selectedNodeId === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => selectNode(node.id)}
                className={`text-left p-3 rounded-xl border transition-all ${
                  active
                    ? 'bg-xroad-blue/20 border-xroad-cyan shadow-glow-cyan'
                    : 'bg-space-deep/80 border-space-border hover:border-xroad-blue/60'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: node.color }}
                  />
                  <span className="font-mono text-xs text-xroad-cyan">{node.code}</span>
                </div>
                <div className="font-display font-medium text-sm text-white mt-1">
                  {node.name[language]}
                </div>
                <div className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                  {node.shortRole[language]}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function GalaxySceneContent() {
  const mode = useGalaxyStore((s) => s.mode);
  const securityLayer = useGalaxyStore((s) => s.securityLayer);
  const activeScenarioId = useGalaxyStore((s) => s.activeScenarioId);
  const flowStepIndex = useGalaxyStore((s) => s.flowStepIndex);
  const performanceMode = useGalaxyStore((s) => s.performanceMode);
  const reducedMotion = usePrefersReducedMotion();
  const effectivePerformance = performanceMode || reducedMotion;
  const requestResult = useRequestLabStore((s) => s.result);
  const requestHopIndex = useRequestLabStore((s) => s.activeHopIndex);
  const activeIncidentId = useTroubleshootStore((s) => s.activeIncidentId);
  const remediatedMap = useTroubleshootStore((s) => s.remediatedMap);
  const incidentHopIndex = useTroubleshootStore((s) => s.activeHopIndex);
  const customNodes = useBuilderStore((s) => s.customNodes);
  const customConnections = useBuilderStore((s) => s.customConnections);
  const federationEnabled = useBuilderStore((s) => s.federationEnabled);
  const degradedNodeId = useMonitoringStore((s) => s.degradedNodeId);
  const activeWorkflowId = useGovernanceStore((s) => s.activeWorkflowId);
  const workflowStepIndex = useGovernanceStore((s) => s.workflowStepIndex);

  const { nodes, connections } = useMemo(
    () => getMergedTopology(customNodes, customConnections, federationEnabled),
    [customNodes, customConnections, federationEnabled]
  );

  const activeFlowNodeIds = useMemo(() => {
    if (mode !== 'flow') return new Set<string>();
    const scenario = FLOW_SCENARIOS.find((s) => s.id === activeScenarioId) ?? FLOW_SCENARIOS[0];
    const step = scenario.steps[flowStepIndex];
    if (!step) return new Set<string>();
    return new Set([step.fromNodeId, step.toNodeId]);
  }, [mode, activeScenarioId, flowStepIndex]);

  const activeRequestHop = useMemo(() => {
    if (mode !== 'request' || !requestResult) return null;
    return requestResult.hops[requestHopIndex] ?? null;
  }, [mode, requestResult, requestHopIndex]);

  const activeIncident = useMemo(() => {
    if (mode !== 'troubleshoot') return null;
    const scenario =
      FAILURE_SCENARIOS.find((s) => s.id === activeIncidentId) ?? FAILURE_SCENARIOS[0];
    const isRemediated = Boolean(remediatedMap[activeIncidentId]);
    const hops = isRemediated ? scenario.recoveredHops : scenario.brokenHops;
    return {
      scenario,
      isRemediated,
      hop: hops[incidentHopIndex] ?? hops[0],
    };
  }, [mode, activeIncidentId, remediatedMap, incidentHopIndex]);

  const activeGovNodeIds = useMemo(() => {
    if (mode !== 'governance') return null;
    const wf =
      GOVERNANCE_WORKFLOWS.find((w) => w.id === activeWorkflowId) ?? GOVERNANCE_WORKFLOWS[0];
    const step = wf.steps[workflowStepIndex] ?? wf.steps[0];
    return new Set(step.highlightNodeIds);
  }, [mode, activeWorkflowId, workflowStepIndex]);

  const activeSecurityNodeIds = useMemo(() => {
    if (mode !== 'security' || securityLayer === 'all') return null;
    const ids = new Set<string>();
    for (const conn of connections) {
      if (conn.securityLayer === securityLayer) {
        ids.add(conn.from);
        ids.add(conn.to);
      }
    }
    return ids;
  }, [mode, securityLayer, connections]);

  return (
    <>
      <color attach="background" args={['#050A14']} />
      <fog attach="fog" args={['#050A14', 24, 64]} />

      <ambientLight intensity={0.72} />
      <pointLight position={[0, 10, 6]} intensity={2.1} color="#00C8FF" distance={45} />
      <pointLight position={[-10, -4, 8]} intensity={1.4} color="#0066FF" distance={40} />
      <pointLight position={[10, 4, -6]} intensity={1.6} color="#6A3CFF" distance={40} />

      <Starfield performanceMode={effectivePerformance} />
      <ConnectionArcs />

      {nodes.map((node) => {
        const isActiveInRequest =
          activeRequestHop !== null &&
          (activeRequestHop.fromNodeId === node.id || activeRequestHop.toNodeId === node.id);
        const isActiveInIncident =
          activeIncident !== null &&
          (activeIncident.hop?.fromNodeId === node.id ||
            activeIncident.hop?.toNodeId === node.id ||
            activeIncident.scenario.faultyNodeIds.includes(node.id));
        const isActiveInGov = activeGovNodeIds !== null && activeGovNodeIds.has(node.id);
        const isRequestAlert =
          activeRequestHop !== null &&
          activeRequestHop.status === 'denied' &&
          (node.id === 'provider-ss' || node.id === 'provider-subsystem');
        const isIncidentAlert =
          activeIncident !== null &&
          !activeIncident.isRemediated &&
          activeIncident.scenario.faultyNodeIds.includes(node.id);
        const isMonitoringAlert = mode === 'monitoring' && degradedNodeId === node.id;

        const isAlertNode = isRequestAlert || isIncidentAlert || isMonitoringAlert;
        const isActiveInFlow =
          activeFlowNodeIds.has(node.id) ||
          isActiveInRequest ||
          isActiveInIncident ||
          isActiveInGov;
        const isDimmed =
          (mode === 'flow' && !activeFlowNodeIds.has(node.id)) ||
          (mode === 'request' && activeRequestHop !== null && !isActiveInRequest && !isAlertNode) ||
          (mode === 'troubleshoot' && !isActiveInIncident) ||
          (mode === 'governance' && activeGovNodeIds !== null && !isActiveInGov) ||
          (activeSecurityNodeIds !== null && !activeSecurityNodeIds.has(node.id));

        return (
          <GalaxyNodeMesh
            key={node.id}
            node={node}
            isActiveInFlow={isActiveInFlow}
            isAlertNode={isAlertNode}
            isDimmed={isDimmed}
            performanceMode={effectivePerformance}
          />
        );
      })}

      <FlowPacket />
      <RequestPacket />
      <TroubleshootPacket />
      <TrafficStream />
      <CameraRig />
    </>
  );
}

export function GalaxyCanvas() {
  const performanceMode = useGalaxyStore((s) => s.performanceMode);
  const reducedMotion = usePrefersReducedMotion();
  const effectivePerformance = performanceMode || reducedMotion;
  const webglOk = useMemo(() => isWebGLAvailable(), []);

  if (!webglOk) {
    return <Interactive2DFallback />;
  }

  return (
    <CanvasErrorBoundary fallback={<Interactive2DFallback />}>
      <div className="w-full h-full">
        <Canvas
          camera={{ position: [0, 5.2, 15.8], fov: 46, near: 0.1, far: 120 }}
          dpr={effectivePerformance ? [1, 1] : [1, 1.75]}
          gl={{ antialias: !effectivePerformance, powerPreference: 'high-performance' }}
        >
          <GalaxySceneContent />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
