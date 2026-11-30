import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { FAILURE_SCENARIOS } from '@/data/failures';

export type TroubleshootViewMode = 'guided' | 'challenge';

interface TroubleshootState {
  activeIncidentId: string;
  viewMode: TroubleshootViewMode;
  revealedHints: Record<string, number>;
  selectedDiagnosis: Record<string, string>;
  remediatedMap: Record<string, boolean>;
  solvedIncidentIds: string[];
  activeHopIndex: number;
  isAnimating: boolean;

  selectIncident: (id: string) => void;
  setViewMode: (mode: TroubleshootViewMode) => void;
  revealNextHint: (incidentId: string) => void;
  submitDiagnosis: (incidentId: string, optionId: string) => boolean;
  applyRemediation: (incidentId: string) => void;
  resetIncident: (incidentId: string) => void;
  replayTrace: () => void;
  advanceHop: () => void;
  setActiveHopIndex: (index: number) => void;
}

export const useTroubleshootStore = create<TroubleshootState>()(
  persist(
    (set, get) => ({
      activeIncidentId: FAILURE_SCENARIOS[0].id,
      viewMode: 'challenge',
      revealedHints: {},
      selectedDiagnosis: {},
      remediatedMap: {},
      solvedIncidentIds: [],
      activeHopIndex: 0,
      isAnimating: true,

      selectIncident: (activeIncidentId) =>
        set({
          activeIncidentId,
          activeHopIndex: 0,
          isAnimating: true,
        }),

      setViewMode: (viewMode) => set({ viewMode }),

      revealNextHint: (incidentId) =>
        set((state) => {
          const scenario = FAILURE_SCENARIOS.find((s) => s.id === incidentId);
          const maxHints = scenario?.hints.en.length ?? 2;
          const current = state.revealedHints[incidentId] ?? 0;
          return {
            revealedHints: {
              ...state.revealedHints,
              [incidentId]: Math.min(maxHints, current + 1),
            },
          };
        }),

      submitDiagnosis: (incidentId, optionId) => {
        const scenario = FAILURE_SCENARIOS.find((s) => s.id === incidentId);
        const isCorrect = scenario?.correctDiagnosisId === optionId;
        set((state) => ({
          selectedDiagnosis: {
            ...state.selectedDiagnosis,
            [incidentId]: optionId,
          },
        }));
        return isCorrect;
      },

      applyRemediation: (incidentId) =>
        set((state) => {
          const nextSolved = state.solvedIncidentIds.includes(incidentId)
            ? state.solvedIncidentIds
            : [...state.solvedIncidentIds, incidentId];
          return {
            remediatedMap: {
              ...state.remediatedMap,
              [incidentId]: true,
            },
            solvedIncidentIds: nextSolved,
            activeHopIndex: 0,
            isAnimating: true,
          };
        }),

      resetIncident: (incidentId) =>
        set((state) => {
          const nextHints = { ...state.revealedHints };
          const nextDiag = { ...state.selectedDiagnosis };
          const nextRem = { ...state.remediatedMap };
          delete nextHints[incidentId];
          delete nextDiag[incidentId];
          delete nextRem[incidentId];
          return {
            revealedHints: nextHints,
            selectedDiagnosis: nextDiag,
            remediatedMap: nextRem,
            activeHopIndex: 0,
            isAnimating: true,
          };
        }),

      replayTrace: () => set({ activeHopIndex: 0, isAnimating: true }),

      advanceHop: () => {
        const { activeIncidentId, remediatedMap, activeHopIndex } = get();
        const scenario =
          FAILURE_SCENARIOS.find((s) => s.id === activeIncidentId) ?? FAILURE_SCENARIOS[0];
        const hops = remediatedMap[activeIncidentId]
          ? scenario.recoveredHops
          : scenario.brokenHops;
        if (activeHopIndex + 1 < hops.length) {
          set({ activeHopIndex: activeHopIndex + 1 });
        } else {
          set({ isAnimating: false });
        }
      },

      setActiveHopIndex: (activeHopIndex) => set({ activeHopIndex, isAnimating: false }),
    }),
    {
      name: 'xroad-galaxy-troubleshoot-v2',
      partialize: (state) => ({
        solvedIncidentIds: state.solvedIncidentIds,
      }),
    }
  )
);
