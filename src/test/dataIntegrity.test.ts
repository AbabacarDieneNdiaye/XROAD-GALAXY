import { describe, expect, it } from 'vitest';
import { XROAD_CONNECTIONS, XROAD_NODES, NODE_MAP } from '@/data/topology';
import { FLOW_SCENARIOS } from '@/data/flows';
import { QUIZ_QUESTIONS } from '@/data/quiz';
import {
  xroadNodeSchema,
  xroadConnectionSchema,
  flowScenarioSchema,
  quizQuestionSchema,
} from '@/types/schemas';

describe('X-Road Galaxy data integrity', () => {
  it('validates every X-Road node against the Zod schema with unique IDs', () => {
    const ids = new Set<string>();
    for (const node of XROAD_NODES) {
      expect(() => xroadNodeSchema.parse(node)).not.toThrow();
      expect(ids.has(node.id)).toBe(false);
      ids.add(node.id);
    }
    expect(XROAD_NODES.length).toBeGreaterThanOrEqual(10);
  });

  it('validates every connection and ensures endpoints exist in topology', () => {
    const connectionIds = new Set<string>();
    for (const conn of XROAD_CONNECTIONS) {
      expect(() => xroadConnectionSchema.parse(conn)).not.toThrow();
      expect(connectionIds.has(conn.id)).toBe(false);
      connectionIds.add(conn.id);
      expect(NODE_MAP[conn.from]).toBeDefined();
      expect(NODE_MAP[conn.to]).toBeDefined();
    }
  });

  it('validates all message flow scenarios and their node/connection references', () => {
    const connIds = new Set(XROAD_CONNECTIONS.map((c) => c.id));
    expect(FLOW_SCENARIOS.length).toBeGreaterThanOrEqual(3);

    for (const scenario of FLOW_SCENARIOS) {
      expect(() => flowScenarioSchema.parse(scenario)).not.toThrow();
      for (const step of scenario.steps) {
        expect(NODE_MAP[step.fromNodeId]).toBeDefined();
        expect(NODE_MAP[step.toNodeId]).toBeDefined();
        if (step.connectionId) {
          expect(connIds.has(step.connectionId)).toBe(true);
        }
      }
    }
  });

  it('validates all certification quiz questions, correct options, and 3D node links', () => {
    const ids = new Set<string>();
    expect(QUIZ_QUESTIONS.length).toBeGreaterThanOrEqual(30);

    for (const q of QUIZ_QUESTIONS) {
      expect(() => quizQuestionSchema.parse(q)).not.toThrow();
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
      expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);
      expect(NODE_MAP[q.relatedNodeId]).toBeDefined();
    }
  });
});
