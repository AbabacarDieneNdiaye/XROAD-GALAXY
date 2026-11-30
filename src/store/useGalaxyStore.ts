import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppMode, CameraPreset, Language, SecurityLayer } from '@/types/xroad';
import { FLOW_SCENARIOS } from '@/data/flows';

interface GalaxyState {
  mode: AppMode;
  language: Language;
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  cameraPreset: CameraPreset;
  cameraNonce: number;
  securityLayer: SecurityLayer;
  selectedCertificateId: string | null;
  performanceMode: boolean;
  indexOpen: boolean;

  // Flow simulator state
  activeScenarioId: string;
  flowStepIndex: number;
  isFlowPlaying: boolean;
  flowSpeed: 0.5 | 1 | 2;
  followCam: boolean;

  // Actions
  setMode: (mode: AppMode) => void;
  setLanguage: (lang: Language) => void;
  selectNode: (nodeId: string | null) => void;
  hoverNode: (nodeId: string | null) => void;
  setCameraPreset: (preset: CameraPreset) => void;
  setSecurityLayer: (layer: SecurityLayer) => void;
  selectCertificate: (certId: string | null) => void;
  togglePerformanceMode: () => void;
  setIndexOpen: (open: boolean) => void;

  // Flow actions
  setActiveScenario: (scenarioId: string) => void;
  setFlowStepIndex: (index: number) => void;
  nextFlowStep: () => void;
  prevFlowStep: () => void;
  toggleFlowPlaying: () => void;
  setFlowPlaying: (playing: boolean) => void;
  setFlowSpeed: (speed: 0.5 | 1 | 2) => void;
  toggleFollowCam: () => void;
  jumpToNodeInExplorer: (nodeId: string) => void;
}

export const useGalaxyStore = create<GalaxyState>()(
  persist(
    (set, get) => ({
      mode: 'explore',
      language: 'fr',
      selectedNodeId: 'central-server',
      hoveredNodeId: null,
      cameraPreset: 'global',
      cameraNonce: 0,
      securityLayer: 'all',
      selectedCertificateId: 'cert-client-auth',
      performanceMode: false,
      indexOpen: false,

      activeScenarioId: FLOW_SCENARIOS[0].id,
      flowStepIndex: 0,
      isFlowPlaying: false,
      flowSpeed: 1,
      followCam: false,

      setMode: (mode) =>
        set((state) => ({
          mode,
          isFlowPlaying: mode === 'flow' ? state.isFlowPlaying : false,
        })),

      setLanguage: (language) => set({ language }),

      selectNode: (selectedNodeId) => set({ selectedNodeId }),

      hoverNode: (hoveredNodeId) => set({ hoveredNodeId }),

      setCameraPreset: (cameraPreset) =>
        set((state) => ({
          cameraPreset,
          cameraNonce: state.cameraNonce + 1,
        })),

      setSecurityLayer: (securityLayer) => set({ securityLayer }),

      selectCertificate: (selectedCertificateId) => set({ selectedCertificateId }),

      togglePerformanceMode: () =>
        set((state) => ({ performanceMode: !state.performanceMode })),

      setIndexOpen: (indexOpen) => set({ indexOpen }),

      setActiveScenario: (activeScenarioId) =>
        set({
          activeScenarioId,
          flowStepIndex: 0,
          isFlowPlaying: false,
        }),

      setFlowStepIndex: (flowStepIndex) => set({ flowStepIndex }),

      nextFlowStep: () => {
        const { activeScenarioId, flowStepIndex } = get();
        const scenario =
          FLOW_SCENARIOS.find((s) => s.id === activeScenarioId) ?? FLOW_SCENARIOS[0];
        const nextIndex = (flowStepIndex + 1) % scenario.steps.length;
        set({ flowStepIndex: nextIndex });
      },

      prevFlowStep: () => {
        const { activeScenarioId, flowStepIndex } = get();
        const scenario =
          FLOW_SCENARIOS.find((s) => s.id === activeScenarioId) ?? FLOW_SCENARIOS[0];
        const prevIndex =
          (flowStepIndex - 1 + scenario.steps.length) % scenario.steps.length;
        set({ flowStepIndex: prevIndex });
      },

      toggleFlowPlaying: () => set((state) => ({ isFlowPlaying: !state.isFlowPlaying })),

      setFlowPlaying: (isFlowPlaying) => set({ isFlowPlaying }),

      setFlowSpeed: (flowSpeed) => set({ flowSpeed }),

      toggleFollowCam: () => set((state) => ({ followCam: !state.followCam })),

      jumpToNodeInExplorer: (nodeId) =>
        set({
          mode: 'explore',
          selectedNodeId: nodeId,
          isFlowPlaying: false,
        }),
    }),
    {
      name: 'xroad-galaxy-prefs',
      partialize: (state) => ({
        language: state.language,
        performanceMode: state.performanceMode,
      }),
    }
  )
);
