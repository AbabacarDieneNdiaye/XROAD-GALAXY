import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import { FAILURE_SCENARIOS } from '@/data/failures';
import { FLOW_SCENARIOS } from '@/data/flows';
import { GOVERNANCE_WORKFLOWS } from '@/data/governance';
import { useGalaxyStore } from '@/store/useGalaxyStore';
import { useRequestLabStore } from '@/store/useRequestLabStore';
import { useTroubleshootStore } from '@/store/useTroubleshootStore';
import { getMergedTopology, useBuilderStore } from '@/store/useBuilderStore';
import { useMonitoringStore } from '@/store/useMonitoringStore';
import { useGovernanceStore } from '@/store/useGovernanceStore';
import { buildConnectionCurve } from './curves';

export function ConnectionArcs() {
  const mode = useGalaxyStore((s) => s.mode);
  const securityLayer = useGalaxyStore((s) => s.securityLayer);
  const selectedNodeId = useGalaxyStore((s) => s.selectedNodeId);
  const activeScenarioId = useGalaxyStore((s) => s.activeScenarioId);
  const flowStepIndex = useGalaxyStore((s) => s.flowStepIndex);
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

  const activeStep = useMemo(() => {
    if (mode !== 'flow') return null;
    const scenario = FLOW_SCENARIOS.find((s) => s.id === activeScenarioId) ?? FLOW_SCENARIOS[0];
    return scenario.steps[flowStepIndex] ?? null;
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

  const activeGovStep = useMemo(() => {
    if (mode !== 'governance') return null;
    const wf =
      GOVERNANCE_WORKFLOWS.find((w) => w.id === activeWorkflowId) ?? GOVERNANCE_WORKFLOWS[0];
    return wf.steps[workflowStepIndex] ?? wf.steps[0];
  }, [mode, activeWorkflowId, workflowStepIndex]);

  const arcs = useMemo(() => {
    const { connections, nodeMap } = getMergedTopology(
      customNodes,
      customConnections,
      federationEnabled
    );
    return connections
      .map((conn) => {
        const fromNode = nodeMap[conn.from];
        const toNode = nodeMap[conn.to];
        if (!fromNode || !toNode) return null;
        const curve = buildConnectionCurve(fromNode.position, toNode.position, conn.arcHeight ?? 0.6);
        const points = curve.getPoints(36);
        return { conn, points };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [customNodes, customConnections, federationEnabled]);

  return (
    <group>
      {arcs.map(({ conn, points }) => {
        const isFlowHighlighted = activeStep?.connectionId === conn.id;
        const isRequestHighlighted = activeRequestHop?.connectionId === conn.id;
        const isSelectedNodeLink =
          (mode === 'explore' || mode === 'builder') &&
          selectedNodeId !== null &&
          (conn.from === selectedNodeId || conn.to === selectedNodeId);
        const isSecurityMatch =
          mode === 'security' &&
          (securityLayer === 'all' || conn.securityLayer === securityLayer);

        let opacity = 0.34;
        let lineWidth = 1.5;
        let color = conn.color;

        if (mode === 'flow') {
          opacity = isFlowHighlighted ? 0.95 : 0.14;
          lineWidth = isFlowHighlighted ? 3.2 : 1;
          if (isFlowHighlighted && activeStep) color = activeStep.packetColor;
        } else if (mode === 'request' && activeRequestHop) {
          opacity = isRequestHighlighted ? 0.95 : 0.14;
          lineWidth = isRequestHighlighted ? 3.4 : 1;
          if (isRequestHighlighted) {
            color = activeRequestHop.status === 'denied' ? '#FF4B4B' : '#00D26A';
          }
        } else if (mode === 'troubleshoot' && activeIncident) {
          const isBrokenLink =
            !activeIncident.isRemediated &&
            activeIncident.scenario.brokenConnectionId === conn.id;
          const isActiveIncidentLink = activeIncident.hop?.connectionId === conn.id;

          if (isBrokenLink) {
            opacity = 0.96;
            lineWidth = 3.5;
            color = '#FF4B4B';
          } else if (isActiveIncidentLink) {
            opacity = 0.95;
            lineWidth = 3.2;
            color = activeIncident.hop?.status === 'denied' ? '#FF4B4B' : '#00D26A';
          } else {
            opacity = 0.12;
            lineWidth = 1;
          }
        } else if (mode === 'monitoring') {
          const isDegradedLink =
            degradedNodeId !== null && (conn.from === degradedNodeId || conn.to === degradedNodeId);
          opacity = isDegradedLink ? 0.95 : 0.52;
          lineWidth = isDegradedLink ? 3.0 : 1.7;
          if (isDegradedLink) color = '#FF4B4B';
        } else if (mode === 'governance' && activeGovStep) {
          const isGovLink = activeGovStep.highlightConnectionId === conn.id;
          opacity = isGovLink ? 0.95 : 0.16;
          lineWidth = isGovLink ? 3.2 : 1;
          if (isGovLink) color = '#A855F7';
        } else if (mode === 'security') {
          opacity = isSecurityMatch ? 0.9 : 0.1;
          lineWidth = isSecurityMatch ? 2.8 : 1;
        } else if (selectedNodeId) {
          opacity = isSelectedNodeLink ? 0.85 : 0.24;
          lineWidth = isSelectedNodeLink ? 2.4 : 1.2;
        }

        return (
          <Line
            key={conn.id}
            points={points}
            color={color}
            lineWidth={lineWidth}
            transparent
            opacity={opacity}
            dashed={conn.kind === 'global-config' || conn.kind === 'trust-ocsp'}
            dashSize={0.28}
            gapSize={0.14}
          />
        );
      })}
    </group>
  );
}
