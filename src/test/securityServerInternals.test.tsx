import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@/i18n';
import { NODE_MAP } from '@/data/topology';
import {
  SECURITY_SERVER_INTERNAL_LINKS,
  SECURITY_SERVER_SUBCOMPONENTS,
} from '@/data/securityServerInternals';
import { internalLinkSchema, subComponentSchema } from '@/types/schemas';
import { EncyclopediaPanel } from '@/components/panels/EncyclopediaPanel';
import { useGalaxyStore } from '@/store/useGalaxyStore';

describe('Sprint C2 — Security Server Detailed Internal Model & X-Ray View', () => {
  beforeEach(() => {
    useGalaxyStore.setState({
      mode: 'explore',
      language: 'en',
      selectedNodeId: 'client-ss',
    });
  });

  it('validates all Security Server sub-components and internal links with zero orphan refs', () => {
    const subIds = new Set<string>();
    for (const sub of SECURITY_SERVER_SUBCOMPONENTS) {
      expect(() => subComponentSchema.parse(sub)).not.toThrow();
      expect(subIds.has(sub.id)).toBe(false);
      subIds.add(sub.id);
    }

    // Ensure official NIIS processes & external support systems are modeled
    const processNames = SECURITY_SERVER_SUBCOMPONENTS.map((s) => s.processName).join(' ');
    expect(processNames).toContain('xroad-proxy');
    expect(processNames).toContain('xroad-proxy-ui-api');
    expect(processNames).toContain('xroad-signer');
    expect(processNames).toContain('xroad-confclient');
    expect(processNames).toContain('postgresql');
    expect(processNames).toContain('xroad-addon-messagelog');
    expect(processNames).toContain('xroad-opmonitor');
    expect(processNames).toContain('xroad-monitor');
    expect(processNames).toContain('PKCS#11');
    expect(processNames).toContain('ACME');

    for (const link of SECURITY_SERVER_INTERNAL_LINKS) {
      expect(() => internalLinkSchema.parse(link)).not.toThrow();
      expect(subIds.has(link.fromSubId)).toBe(true);
      expect(subIds.has(link.toSubId)).toBe(true);
    }

    expect(NODE_MAP['client-ss'].subComponents?.length).toBe(
      SECURITY_SERVER_SUBCOMPONENTS.length
    );
    expect(NODE_MAP['provider-ss'].subComponents?.length).toBe(
      SECURITY_SERVER_SUBCOMPONENTS.length
    );
  });

  it('renders on-demand X-Ray Internals tab in EncyclopediaPanel and filters tiers', () => {
    render(<EncyclopediaPanel />);

    const xrayTab = screen.getByRole('button', { name: /X-Ray Internals|Radiographie/i });
    fireEvent.click(xrayTab);

    expect(screen.getByText(/Security Server Internals|Architecture interne Security Server/i)).toBeInTheDocument();
    expect(screen.getByText('xroad-confclient')).toBeInTheDocument();

    // Filter to External tier only -> ACME & HSM visible, xroad-confclient hidden
    fireEvent.click(screen.getByRole('button', { name: /^(External|Externes)$/i }));
    expect(screen.getByText('ACME Certificate Automation')).toBeInTheDocument();
    expect(screen.queryByText('xroad-confclient')).not.toBeInTheDocument();
  });
});
