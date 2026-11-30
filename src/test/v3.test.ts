import { beforeEach, describe, expect, it } from 'vitest';
import {
  FEDERATION_CONNECTIONS,
  FEDERATION_NODES,
  GOVERNANCE_WORKFLOWS,
  LEARNING_TRACKS,
} from '@/data/governance';
import {
  governanceWorkflowSchema,
  xroadConnectionSchema,
  xroadNodeSchema,
} from '@/types/schemas';
import { getMergedTopology, useBuilderStore } from '@/store/useBuilderStore';
import { useMonitoringStore } from '@/store/useMonitoringStore';
import { useGovernanceStore } from '@/store/useGovernanceStore';

describe('Release V3.0 — Builder, Monitoring & Governance', () => {
  beforeEach(() => {
    useBuilderStore.getState().resetBuilder();
    useMonitoringStore.setState({
      trafficProfile: 'normal',
      isLive: true,
      degradedNodeId: null,
      alerts: [],
    });
    useGovernanceStore.setState({
      activeWorkflowId: GOVERNANCE_WORKFLOWS[0].id,
      workflowStepIndex: 0,
      completedWorkflowIds: [],
      completedTrackStepIds: [],
    });
  });

  it('validates federation nodes, connections, and governance workflows with Zod', () => {
    for (const node of FEDERATION_NODES) {
      expect(() => xroadNodeSchema.parse(node)).not.toThrow();
    }
    for (const conn of FEDERATION_CONNECTIONS) {
      expect(() => xroadConnectionSchema.parse(conn)).not.toThrow();
    }
    for (const wf of GOVERNANCE_WORKFLOWS) {
      expect(() => governanceWorkflowSchema.parse(wf)).not.toThrow();
    }
    expect(LEARNING_TRACKS).toHaveLength(3);
  });

  it('adds custom nodes, toggles federation, and round-trips Zod-validated JSON', () => {
    const created = useBuilderStore.getState().addCustomNode({
      kind: 'security-server',
      code: 'SS-BANK',
      name: 'Bank Security Server',
      targetNodeId: 'central-server',
    });
    useBuilderStore.getState().toggleFederation();

    const merged = getMergedTopology(
      useBuilderStore.getState().customNodes,
      useBuilderStore.getState().customConnections,
      useBuilderStore.getState().federationEnabled
    );
    expect(merged.nodeMap[created.id]).toBeDefined();
    expect(merged.nodeMap['fed-central-server']).toBeDefined();

    const exported = useBuilderStore.getState().exportTopologyJson();
    useBuilderStore.getState().resetBuilder();
    expect(useBuilderStore.getState().customNodes).toHaveLength(0);

    const imported = useBuilderStore.getState().importTopologyJson(exported);
    expect(imported.ok).toBe(true);
    expect(useBuilderStore.getState().customNodes).toHaveLength(1);
    expect(useBuilderStore.getState().federationEnabled).toBe(true);

    const bad = useBuilderStore.getState().importTopologyJson('{ "broken": true }');
    expect(bad.ok).toBe(false);
  });

  it('updates live monitoring metrics and correlates injected faults with alerts', () => {
    useMonitoringStore.getState().setTrafficProfile('spike');
    expect(useMonitoringStore.getState().requestsPerSec).toBeGreaterThan(250);

    useMonitoringStore.getState().toggleNodeDegradation('provider-ss');
    expect(useMonitoringStore.getState().degradedNodeId).toBe('provider-ss');
    expect(useMonitoringStore.getState().alerts).toHaveLength(1);
    expect(useMonitoringStore.getState().p95LatencyMs).toBeGreaterThan(200);
  });

  it('completes governance workflows and tracks learning path progress', () => {
    const wf = GOVERNANCE_WORKFLOWS[0];
    for (let i = 0; i < wf.steps.length; i++) {
      useGovernanceStore.getState().advanceWorkflowStep();
    }
    expect(useGovernanceStore.getState().completedWorkflowIds).toContain(wf.id);

    useGovernanceStore.getState().markTrackStepCompleted('dev-1');
    expect(useGovernanceStore.getState().completedTrackStepIds).toContain('dev-1');
  });
});
