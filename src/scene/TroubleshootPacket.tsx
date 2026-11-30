import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { NODE_MAP, XROAD_CONNECTIONS } from '@/data/topology';
import { FAILURE_SCENARIOS } from '@/data/failures';
import { useGalaxyStore } from '@/store/useGalaxyStore';
import { useTroubleshootStore } from '@/store/useTroubleshootStore';
import { buildConnectionCurve } from './curves';

export function TroubleshootPacket() {
  const mode = useGalaxyStore((s) => s.mode);
  const activeIncidentId = useTroubleshootStore((s) => s.activeIncidentId);
  const remediatedMap = useTroubleshootStore((s) => s.remediatedMap);
  const activeHopIndex = useTroubleshootStore((s) => s.activeHopIndex);
  const isAnimating = useTroubleshootStore((s) => s.isAnimating);
  const advanceHop = useTroubleshootStore((s) => s.advanceHop);

  const packetRef = useRef<THREE.Group>(null);
  const progressRef = useRef(0);

  const isRemediated = Boolean(remediatedMap[activeIncidentId]);

  const activeHop = useMemo(() => {
    const scenario =
      FAILURE_SCENARIOS.find((s) => s.id === activeIncidentId) ?? FAILURE_SCENARIOS[0];
    const hops = isRemediated ? scenario.recoveredHops : scenario.brokenHops;
    return hops[activeHopIndex] ?? hops[0];
  }, [activeIncidentId, isRemediated, activeHopIndex]);

  const curve = useMemo(() => {
    if (!activeHop) return null;
    const fromNode = NODE_MAP[activeHop.fromNodeId];
    const toNode = NODE_MAP[activeHop.toNodeId];
    if (!fromNode || !toNode) return null;
    const conn = XROAD_CONNECTIONS.find((c) => c.id === activeHop.connectionId);
    return buildConnectionCurve(fromNode.position, toNode.position, conn?.arcHeight ?? 0.85);
  }, [activeHop]);

  useEffect(() => {
    progressRef.current = 0;
  }, [activeIncidentId, isRemediated, activeHopIndex]);

  useFrame((_, delta) => {
    if (mode !== 'troubleshoot' || !curve || !packetRef.current) return;

    if (isAnimating) {
      progressRef.current += delta * 0.62;
      if (progressRef.current >= 1) {
        progressRef.current = 0;
        advanceHop();
        return;
      }
    } else {
      // Stop right near the fault endpoint on denied hops, or gently loop on recovered hops
      if (activeHop?.status === 'denied') {
        progressRef.current = 0.58 + Math.sin(performance.now() * 0.005) * 0.08;
      } else {
        progressRef.current = (progressRef.current + delta * 0.28) % 1;
      }
    }

    const pt = curve.getPoint(Math.max(0, Math.min(1, progressRef.current)));
    packetRef.current.position.copy(pt);
  });

  if (mode !== 'troubleshoot' || !curve || !activeHop) return null;

  const packetColor = activeHop.status === 'denied' ? '#FF4B4B' : '#00D26A';

  return (
    <group ref={packetRef}>
      <mesh>
        <sphereGeometry args={[0.25, 20, 20]} />
        <meshBasicMaterial color={packetColor} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.52, 16, 16]} />
        <meshBasicMaterial
          color={packetColor}
          transparent
          opacity={0.4}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <Html position={[0, 0.62, 0]} center distanceFactor={13} style={{ pointerEvents: 'none' }}>
        <div
          className="px-2 py-0.5 rounded-md bg-space-black/95 border text-[10px] font-mono font-bold whitespace-nowrap shadow-lg"
          style={{ borderColor: packetColor, color: packetColor }}
        >
          {activeHop.packetLabel}
        </div>
      </Html>
    </group>
  );
}
