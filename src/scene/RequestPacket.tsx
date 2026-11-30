import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { NODE_MAP, XROAD_CONNECTIONS } from '@/data/topology';
import { useGalaxyStore } from '@/store/useGalaxyStore';
import { useRequestLabStore } from '@/store/useRequestLabStore';
import { buildConnectionCurve } from './curves';

export function RequestPacket() {
  const mode = useGalaxyStore((s) => s.mode);
  const result = useRequestLabStore((s) => s.result);
  const activeHopIndex = useRequestLabStore((s) => s.activeHopIndex);
  const isAnimating = useRequestLabStore((s) => s.isAnimating);
  const advanceHop = useRequestLabStore((s) => s.advanceHop);

  const packetRef = useRef<THREE.Group>(null);
  const progressRef = useRef(0);

  const activeHop = result?.hops[activeHopIndex] ?? null;

  const curve = useMemo(() => {
    if (!activeHop) return null;
    const fromNode = NODE_MAP[activeHop.fromNodeId];
    const toNode = NODE_MAP[activeHop.toNodeId];
    if (!fromNode || !toNode) return null;
    const conn = XROAD_CONNECTIONS.find((c) => c.id === activeHop.connectionId);
    return buildConnectionCurve(fromNode.position, toNode.position, conn?.arcHeight ?? 0.8);
  }, [activeHop]);

  useEffect(() => {
    progressRef.current = 0;
  }, [result?.requestId, activeHopIndex]);

  useFrame((_, delta) => {
    if (mode !== 'request' || !curve || !packetRef.current) return;

    if (isAnimating) {
      progressRef.current += delta * 0.72;
      if (progressRef.current >= 1) {
        progressRef.current = 0;
        advanceHop();
        return;
      }
    } else {
      progressRef.current = (progressRef.current + delta * 0.28) % 1;
    }

    const pt = curve.getPoint(progressRef.current);
    packetRef.current.position.copy(pt);
  });

  if (mode !== 'request' || !curve || !activeHop) return null;

  const packetColor = activeHop.status === 'denied' ? '#FF4B4B' : '#00D26A';

  return (
    <group ref={packetRef}>
      <mesh>
        <sphereGeometry args={[0.24, 20, 20]} />
        <meshBasicMaterial color={packetColor} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.48, 16, 16]} />
        <meshBasicMaterial
          color={packetColor}
          transparent
          opacity={0.38}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <Html position={[0, 0.58, 0]} center distanceFactor={13} style={{ pointerEvents: 'none' }}>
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
