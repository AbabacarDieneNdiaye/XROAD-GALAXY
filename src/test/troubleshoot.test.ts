import { beforeEach, describe, expect, it } from 'vitest';
import { FAILURE_SCENARIOS } from '@/data/failures';
import { NODE_MAP, XROAD_CONNECTIONS } from '@/data/topology';
import { failureScenarioSchema } from '@/types/schemas';
import { useTroubleshootStore } from '@/store/useTroubleshootStore';

describe('Sprint 7 & 8 — Failure scenarios & Troubleshooting lab', () => {
  beforeEach(() => {
    useTroubleshootStore.setState({
      activeIncidentId: FAILURE_SCENARIOS[0].id,
      viewMode: 'challenge',
      revealedHints: {},
      selectedDiagnosis: {},
      remediatedMap: {},
      solvedIncidentIds: [],
      activeHopIndex: 0,
      isAnimating: true,
    });
  });

  it('validates all 5 failure scenarios against Zod schema and topology references', () => {
    expect(FAILURE_SCENARIOS).toHaveLength(5);
    const connIds = new Set(XROAD_CONNECTIONS.map((c) => c.id));
    const ids = new Set<string>();

    for (const scenario of FAILURE_SCENARIOS) {
      expect(() => failureScenarioSchema.parse(scenario)).not.toThrow();
      expect(ids.has(scenario.id)).toBe(false);
      ids.add(scenario.id);

      expect(connIds.has(scenario.brokenConnectionId)).toBe(true);
      for (const nodeId of scenario.faultyNodeIds) {
        expect(NODE_MAP[nodeId]).toBeDefined();
      }
      expect(scenario.diagnosisOptions.some((o) => o.id === scenario.correctDiagnosisId)).toBe(
        true
      );
      expect(scenario.brokenHops.some((h) => h.status === 'denied')).toBe(true);
      expect(scenario.recoveredHops.every((h) => h.status === 'ok')).toBe(true);

      for (const hop of [...scenario.brokenHops, ...scenario.recoveredHops]) {
        expect(NODE_MAP[hop.fromNodeId]).toBeDefined();
        expect(NODE_MAP[hop.toNodeId]).toBeDefined();
        if (hop.connectionId) {
          expect(connIds.has(hop.connectionId)).toBe(true);
        }
      }
    }
  });

  it('reveals hints progressively up to scenario limit', () => {
    const id = FAILURE_SCENARIOS[0].id;
    useTroubleshootStore.getState().revealNextHint(id);
    expect(useTroubleshootStore.getState().revealedHints[id]).toBe(1);
    useTroubleshootStore.getState().revealNextHint(id);
    expect(useTroubleshootStore.getState().revealedHints[id]).toBe(2);
    useTroubleshootStore.getState().revealNextHint(id);
    expect(useTroubleshootStore.getState().revealedHints[id]).toBe(2);
  });

  it('validates diagnosis, applies live remediation, and tracks solved incidents', () => {
    const scenario = FAILURE_SCENARIOS[1]; // OCSP revoked
    const wrong = useTroubleshootStore.getState().submitDiagnosis(scenario.id, 'a');
    expect(wrong).toBe(false);

    const right = useTroubleshootStore
      .getState()
      .submitDiagnosis(scenario.id, scenario.correctDiagnosisId);
    expect(right).toBe(true);

    useTroubleshootStore.getState().applyRemediation(scenario.id);
    const state = useTroubleshootStore.getState();
    expect(state.remediatedMap[scenario.id]).toBe(true);
    expect(state.solvedIncidentIds).toContain(scenario.id);

    useTroubleshootStore.getState().resetIncident(scenario.id);
    expect(useTroubleshootStore.getState().remediatedMap[scenario.id]).toBeUndefined();
  });
});
