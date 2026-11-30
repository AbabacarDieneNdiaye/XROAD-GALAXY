import { create } from 'zustand';
import type { SimulatedRequestResult } from '@/types/xroad';
import {
  buildDefaultAclMatrix,
  CALLER_SUBSYSTEMS,
  executeSimulatedRequest,
  PROVIDER_SERVICES,
} from '@/data/requestLab';

interface RequestLabState {
  selectedCallerId: string;
  selectedServiceId: string;
  paramValue: string;
  aclMatrix: Record<string, string[]>;
  result: SimulatedRequestResult | null;
  activeHopIndex: number;
  isAnimating: boolean;

  setCallerId: (callerId: string) => void;
  setServiceId: (serviceId: string) => void;
  setParamValue: (value: string) => void;
  toggleAcl: (serviceId: string, callerId: string) => void;
  resetAclMatrix: () => void;
  sendRequest: () => SimulatedRequestResult;
  advanceHop: () => void;
  setActiveHopIndex: (index: number) => void;
  clearResult: () => void;
}

const initialService = PROVIDER_SERVICES[0];

export const useRequestLabStore = create<RequestLabState>((set, get) => ({
  selectedCallerId: CALLER_SUBSYSTEMS[0].id,
  selectedServiceId: initialService.id,
  paramValue: initialService.defaultParamValue,
  aclMatrix: buildDefaultAclMatrix(),
  result: null,
  activeHopIndex: 0,
  isAnimating: false,

  setCallerId: (selectedCallerId) => set({ selectedCallerId }),

  setServiceId: (selectedServiceId) => {
    const svc = PROVIDER_SERVICES.find((s) => s.id === selectedServiceId);
    set({
      selectedServiceId,
      paramValue: svc ? svc.defaultParamValue : '',
    });
  },

  setParamValue: (paramValue) => set({ paramValue }),

  toggleAcl: (serviceId, callerId) =>
    set((state) => {
      const current = state.aclMatrix[serviceId] ?? [];
      const exists = current.includes(callerId);
      const next = exists
        ? current.filter((id) => id !== callerId)
        : [...current, callerId];
      return {
        aclMatrix: {
          ...state.aclMatrix,
          [serviceId]: next,
        },
      };
    }),

  resetAclMatrix: () => set({ aclMatrix: buildDefaultAclMatrix() }),

  sendRequest: () => {
    const { selectedCallerId, selectedServiceId, paramValue, aclMatrix } = get();
    const result = executeSimulatedRequest({
      callerId: selectedCallerId,
      serviceId: selectedServiceId,
      paramValue,
      aclMatrix,
    });
    set({
      result,
      activeHopIndex: 0,
      isAnimating: true,
    });
    return result;
  },

  advanceHop: () => {
    const { result, activeHopIndex } = get();
    if (!result) return;
    if (activeHopIndex + 1 < result.hops.length) {
      set({ activeHopIndex: activeHopIndex + 1 });
    } else {
      set({ isAnimating: false });
    }
  },

  setActiveHopIndex: (activeHopIndex) => set({ activeHopIndex, isAnimating: false }),

  clearResult: () => set({ result: null, activeHopIndex: 0, isAnimating: false }),
}));
