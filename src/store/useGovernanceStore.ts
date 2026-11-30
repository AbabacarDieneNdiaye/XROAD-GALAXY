import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { GOVERNANCE_WORKFLOWS } from '@/data/governance';

interface GovernanceState {
  activeWorkflowId: string;
  workflowStepIndex: number;
  completedWorkflowIds: string[];
  completedTrackStepIds: string[];

  selectWorkflow: (workflowId: string) => void;
  advanceWorkflowStep: () => void;
  resetWorkflow: () => void;
  toggleTrackStepCompleted: (stepId: string) => void;
  markTrackStepCompleted: (stepId: string) => void;
}

export const useGovernanceStore = create<GovernanceState>()(
  persist(
    (set, get) => ({
      activeWorkflowId: GOVERNANCE_WORKFLOWS[0].id,
      workflowStepIndex: 0,
      completedWorkflowIds: [],
      completedTrackStepIds: [],

      selectWorkflow: (activeWorkflowId) =>
        set({
          activeWorkflowId,
          workflowStepIndex: 0,
        }),

      advanceWorkflowStep: () => {
        const { activeWorkflowId, workflowStepIndex, completedWorkflowIds } = get();
        const wf =
          GOVERNANCE_WORKFLOWS.find((w) => w.id === activeWorkflowId) ?? GOVERNANCE_WORKFLOWS[0];

        if (workflowStepIndex + 1 < wf.steps.length) {
          set({ workflowStepIndex: workflowStepIndex + 1 });
        } else {
          const nextDone = completedWorkflowIds.includes(wf.id)
            ? completedWorkflowIds
            : [...completedWorkflowIds, wf.id];
          set({ completedWorkflowIds: nextDone });
        }
      },

      resetWorkflow: () => set({ workflowStepIndex: 0 }),

      toggleTrackStepCompleted: (stepId) =>
        set((state) => {
          const exists = state.completedTrackStepIds.includes(stepId);
          return {
            completedTrackStepIds: exists
              ? state.completedTrackStepIds.filter((id) => id !== stepId)
              : [...state.completedTrackStepIds, stepId],
          };
        }),

      markTrackStepCompleted: (stepId) =>
        set((state) => {
          if (state.completedTrackStepIds.includes(stepId)) return state;
          return {
            completedTrackStepIds: [...state.completedTrackStepIds, stepId],
          };
        }),
    }),
    {
      name: 'xroad-galaxy-governance-v3',
      partialize: (state) => ({
        completedWorkflowIds: state.completedWorkflowIds,
        completedTrackStepIds: state.completedTrackStepIds,
      }),
    }
  )
);
