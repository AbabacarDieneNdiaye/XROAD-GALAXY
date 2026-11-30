import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@/i18n';
import { XROAD_NODES } from '@/data/topology';
import { FEDERATION_NODES } from '@/data/governance';
import { distance3D, findNonCollidingPosition, type Position3D } from '@/scene/layout';
import { buildConnectionCurve } from '@/scene/curves';
import { GalaxyCanvas } from '@/scene/GalaxyCanvas';
import { useBuilderStore } from '@/store/useBuilderStore';
import { useGalaxyStore } from '@/store/useGalaxyStore';

describe('Sprint C4 — 3D Collision-Free Layout & Scene Smoke Tests', () => {
  beforeEach(() => {
    useBuilderStore.getState().resetBuilder();
    useGalaxyStore.setState({
      mode: 'explore',
      language: 'en',
      selectedNodeId: 'central-server',
    });
  });

  it('places 20 consecutive custom Builder nodes without any collision (< 2.6 units)', () => {
    const existing: Position3D[] = [
      ...XROAD_NODES.map((n) => n.position),
      ...FEDERATION_NODES.map((n) => n.position),
    ];

    const kinds: ('security-server' | 'member' | 'subsystem')[] = [
      'security-server',
      'member',
      'subsystem',
    ];

    for (let i = 0; i < 20; i++) {
      const nextPos = findNonCollidingPosition(existing, kinds[i % 3], 2.6);
      for (const prev of existing) {
        expect(distance3D(prev, nextPos)).toBeGreaterThanOrEqual(2.59);
      }
      existing.push(nextPos);
    }
  });

  it('builds valid elevated 3D Bezier curves between topology nodes', () => {
    const curve = buildConnectionCurve([-3.8, 0.2, 1.4], [3.8, 0.2, 1.4], 1.5);
    const mid = curve.getPoint(0.5);
    expect(mid.x).toBeCloseTo(0, 4);
    expect(mid.y).toBeGreaterThan(0.9);
  });

  it('renders GalaxyCanvas interactive 2D fallback cleanly when WebGL is unavailable in jsdom', () => {
    render(<GalaxyCanvas />);
    expect(screen.getByText('Central Server')).toBeInTheDocument();
    expect(screen.getByText('Client Security Server')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Provider Security Server'));
    expect(useGalaxyStore.getState().selectedNodeId).toBe('provider-ss');
  });
});
