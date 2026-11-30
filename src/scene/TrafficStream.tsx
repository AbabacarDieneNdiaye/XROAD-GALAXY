import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGalaxyStore } from '@/store/useGalaxyStore';
import { getMergedTopology, useBuilderStore } from '@/store/useBuilderStore';
import { useMonitoringStore } from '@/store/useMonitoringStore';
import { buildConnectionCurve } from './curves';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export function TrafficStream() {
  const mode = useGalaxyStore((s) => s.mode);
  const performanceMode = useGalaxyStore((s) => s.performanceMode);
  const reducedMotion = usePrefersReducedMotion();
  const customNodes = useBuilderStore((s) => s.customNodes);
  const customConnections = useBuilderStore((s) => s.customConnections);
  const federationEnabled = useBuilderStore((s) => s.federationEnabled);
  const trafficProfile = useMonitoringStore((s) => s.trafficProfile);
  const isLive = useMonitoringStore((s) => s.isLive);
  const degradedNodeId = useMonitoringStore((s) => s.degradedNodeId);

  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);

  const curves = useMemo(() => {
    const { connections, nodeMap } = getMergedTopology(
      customNodes,
      customConnections,
      federationEnabled
    );
    return connections
      .filter((c) => c.kind === 'mtls-message' || c.kind === 'internal-api' || c.kind === 'global-config')
      .map((conn) => {
        const from = nodeMap[conn.from];
        const to = nodeMap[conn.to];
        if (!from || !to) return null;
        return {
          conn,
          curve: buildConnectionCurve(from.position, to.position, conn.arcHeight ?? 0.6),
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [customNodes, customConnections, federationEnabled]);

  const particlesPerCurve = performanceMode
    ? 2
    : trafficProfile === 'spike'
      ? 9
      : trafficProfile === 'low'
        ? 3
        : 5;

  const totalCount = curves.length * particlesPerCurve;

  const offsets = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < totalCount; i++) {
      arr.push((i % particlesPerCurve) / particlesPerCurve + (i * 0.037) % 0.2);
    }
    return arr;
  }, [totalCount, particlesPerCurve]);

  useFrame((state) => {
    if (mode !== 'monitoring' || !meshRef.current || curves.length === 0) return;

    const speed =
      !isLive || reducedMotion
        ? 0
        : trafficProfile === 'spike'
          ? 0.55
          : trafficProfile === 'low'
            ? 0.16
            : 0.32;
    const elapsed = state.clock.elapsedTime * speed;

    let idx = 0;
    for (let cIdx = 0; cIdx < curves.length; cIdx++) {
      const { conn, curve } = curves[cIdx];
      const isAlertLink =
        degradedNodeId !== null && (conn.from === degradedNodeId || conn.to === degradedNodeId);
      colorObj.set(isAlertLink ? '#FF4B4B' : conn.kind === 'mtls-message' ? '#00D26A' : '#00C8FF');

      for (let p = 0; p < particlesPerCurve; p++) {
        const t = (offsets[idx] + elapsed) % 1;
        const pt = curve.getPoint(t);
        dummy.position.copy(pt);
        const s = isAlertLink ? 1.35 : trafficProfile === 'spike' ? 1.15 : 0.9;
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(idx, dummy.matrix);
        meshRef.current.setColorAt(idx, colorObj);
        idx++;
      }
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  });

  if (mode !== 'monitoring' || totalCount === 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, totalCount]} key={totalCount}>
      <sphereGeometry args={[0.11, 10, 10]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}
