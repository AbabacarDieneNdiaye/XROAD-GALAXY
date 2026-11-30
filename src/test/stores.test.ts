import { beforeEach, describe, expect, it } from 'vitest';
import { useGalaxyStore } from '@/store/useGalaxyStore';
import { useQuizStore } from '@/store/useQuizStore';

describe('Zustand stores', () => {
  beforeEach(() => {
    useGalaxyStore.setState({
      mode: 'explore',
      selectedNodeId: 'central-server',
      flowStepIndex: 0,
      isFlowPlaying: false,
      securityLayer: 'all',
    });
    useQuizStore.setState({
      status: 'idle',
      answers: {},
      currentIndex: 0,
      bestScorePercent: 0,
      totalAttempts: 0,
      lastScorePercent: null,
    });
  });

  it('switches modes and stops playback when leaving flow mode', () => {
    useGalaxyStore.getState().setMode('flow');
    useGalaxyStore.getState().setFlowPlaying(true);
    expect(useGalaxyStore.getState().isFlowPlaying).toBe(true);

    useGalaxyStore.getState().setMode('security');
    expect(useGalaxyStore.getState().mode).toBe('security');
    expect(useGalaxyStore.getState().isFlowPlaying).toBe(false);
  });

  it('cycles flow steps forward and backward safely', () => {
    useGalaxyStore.getState().setActiveScenario('rest-message-flow');
    useGalaxyStore.getState().nextFlowStep();
    expect(useGalaxyStore.getState().flowStepIndex).toBe(1);
    useGalaxyStore.getState().prevFlowStep();
    expect(useGalaxyStore.getState().flowStepIndex).toBe(0);
    useGalaxyStore.getState().prevFlowStep();
    expect(useGalaxyStore.getState().flowStepIndex).toBe(7);
  });

  it('runs a quiz session and computes score & persisted stats', () => {
    useQuizStore.getState().startQuiz('practice', 'architecture');
    const state = useQuizStore.getState();
    expect(state.status).toBe('active');
    expect(state.sessionQuestions.length).toBeGreaterThan(0);

    for (const q of state.sessionQuestions) {
      useQuizStore.getState().submitAnswer(q.id, q.correctOptionId);
    }
    useQuizStore.getState().finishQuiz();

    const done = useQuizStore.getState();
    expect(done.status).toBe('finished');
    expect(done.lastScorePercent).toBe(100);
    expect(done.bestScorePercent).toBe(100);
    expect(done.totalAttempts).toBe(1);
  });
});
