import { describe, expect, it } from 'vitest';
import { QUIZ_QUESTIONS } from '@/data/quiz';
import { prepareQuizSession } from '@/store/useQuizStore';
import { useBuilderStore } from '@/store/useBuilderStore';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('Sprint C0 & C1 — Pedagogical Integrity & Security Guards', () => {
  it('maintains at least 48 certification questions across all 4 categories', () => {
    expect(QUIZ_QUESTIONS.length).toBeGreaterThanOrEqual(48);

    const byCategory = QUIZ_QUESTIONS.reduce<Record<string, number>>((acc, q) => {
      acc[q.category] = (acc[q.category] ?? 0) + 1;
      return acc;
    }, {});

    expect(byCategory.architecture).toBeGreaterThanOrEqual(12);
    expect(byCategory.security).toBeGreaterThanOrEqual(12);
    expect(byCategory.flows).toBeGreaterThanOrEqual(12);
    expect(byCategory.administration).toBeGreaterThanOrEqual(12);
  });

  it('prevents answer-letter bias (each option a/b/c/d between 15% and 35% of correct answers)', () => {
    const counts: Record<string, number> = { a: 0, b: 0, c: 0, d: 0 };
    for (const q of QUIZ_QUESTIONS) {
      counts[q.correctOptionId] = (counts[q.correctOptionId] ?? 0) + 1;
    }

    for (const letter of ['a', 'b', 'c', 'd']) {
      const share = counts[letter] / QUIZ_QUESTIONS.length;
      expect(share).toBeGreaterThanOrEqual(0.15);
      expect(share).toBeLessThanOrEqual(0.35);
    }
  });

  it('shuffles option order at runtime while preserving correctOptionId validity', () => {
    const sessionA = prepareQuizSession(QUIZ_QUESTIONS, 'exam', 'all', createSeededRng(42));
    const sessionB = prepareQuizSession(QUIZ_QUESTIONS, 'exam', 'all', createSeededRng(99));

    expect(sessionA).toHaveLength(12);

    let reorderedCount = 0;
    for (const q of sessionA) {
      const original = QUIZ_QUESTIONS.find((item) => item.id === q.id)!;
      const origOrder = original.options.map((o) => o.id).join(',');
      const nextOrder = q.options.map((o) => o.id).join(',');
      if (origOrder !== nextOrder) reorderedCount++;
      expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);
    }
    expect(reorderedCount).toBeGreaterThan(0);

    const idsA = sessionA.map((q) => q.id).join(',');
    const idsB = sessionB.map((q) => q.id).join(',');
    expect(idsA).not.toBe(idsB);
  });

  it('rejects oversized JSON payloads in Builder importTopologyJson (>100 KB guard)', () => {
    const oversized = ' '.repeat(100_005);
    const res = useBuilderStore.getState().importTopologyJson(oversized);
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/100 KB/i);
  });
});
