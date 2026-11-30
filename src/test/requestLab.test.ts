import { describe, expect, it, beforeEach } from 'vitest';
import {
  buildDefaultAclMatrix,
  CALLER_SUBSYSTEMS,
  executeSimulatedRequest,
  PROVIDER_SERVICES,
} from '@/data/requestLab';
import { NODE_MAP, XROAD_CONNECTIONS } from '@/data/topology';
import { callerSubsystemSchema, providerServiceSchema } from '@/types/schemas';
import { useRequestLabStore } from '@/store/useRequestLabStore';

describe('Sprint 6 — Request Lab engine & ACL enforcement', () => {
  beforeEach(() => {
    useRequestLabStore.setState({
      selectedCallerId: CALLER_SUBSYSTEMS[0].id,
      selectedServiceId: PROVIDER_SERVICES[0].id,
      paramValue: PROVIDER_SERVICES[0].defaultParamValue,
      aclMatrix: buildDefaultAclMatrix(),
      result: null,
      activeHopIndex: 0,
      isAnimating: false,
    });
  });

  it('validates all caller subsystems and provider services against Zod schemas', () => {
    for (const caller of CALLER_SUBSYSTEMS) {
      expect(() => callerSubsystemSchema.parse(caller)).not.toThrow();
    }
    for (const svc of PROVIDER_SERVICES) {
      expect(() => providerServiceSchema.parse(svc)).not.toThrow();
    }
  });

  it('executes an authorized REST request with 200 OK and full backend trace', () => {
    const res = executeSimulatedRequest({
      callerId: 'caller-citizen-portal',
      serviceId: 'svc-rest-citizen',
      paramValue: '482',
      aclMatrix: buildDefaultAclMatrix(),
    });

    expect(res.aclAllowed).toBe(true);
    expect(res.httpStatus).toBe(200);
    expect(res.requestPreview).toContain('X-Road-Client: EE-GALAXY/GOV/10000001/CITIZEN-PORTAL');
    expect(res.requestPreview).toContain('/r1/EE-GALAXY/GOV/20000002/POPULATION-API/citizens/482');
    expect(res.responsePreview).toContain('HTTP/1.1 200 OK');
    expect(res.hops.some((h) => h.toNodeId === 'provider-is')).toBe(true);

    const connIds = new Set(XROAD_CONNECTIONS.map((c) => c.id));
    for (const hop of res.hops) {
      expect(NODE_MAP[hop.fromNodeId]).toBeDefined();
      expect(NODE_MAP[hop.toNodeId]).toBeDefined();
      if (hop.connectionId) expect(connIds.has(hop.connectionId)).toBe(true);
    }
  });

  it('blocks unauthorized caller at Provider Security Server without reaching Provider IS', () => {
    const res = executeSimulatedRequest({
      callerId: 'caller-open-stats',
      serviceId: 'svc-soap-tax',
      paramValue: 'EE-994021',
      aclMatrix: buildDefaultAclMatrix(),
    });

    expect(res.aclAllowed).toBe(false);
    expect(res.httpStatus).toBe(500);
    expect(res.requestPreview).toContain('<xrd:protocolVersion>4.0</xrd:protocolVersion>');
    expect(res.responsePreview).toContain('Server.ServerProxy.AccessDenied');
    expect(res.hops.some((h) => h.toNodeId === 'provider-is')).toBe(false);
    expect(res.hops.some((h) => h.status === 'denied')).toBe(true);
  });

  it('toggles ACL rules live in Zustand store and flips execution outcome', () => {
    const store = useRequestLabStore.getState();
    store.setCallerId('caller-open-stats');
    store.setServiceId('svc-rest-citizen');

    const denied = useRequestLabStore.getState().sendRequest();
    expect(denied.aclAllowed).toBe(false);
    expect(denied.httpStatus).toBe(403);

    useRequestLabStore.getState().toggleAcl('svc-rest-citizen', 'caller-open-stats');
    const allowed = useRequestLabStore.getState().sendRequest();
    expect(allowed.aclAllowed).toBe(true);
    expect(allowed.httpStatus).toBe(200);
  });
});
