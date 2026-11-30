import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { NODE_MAP, XROAD_CONNECTIONS } from '@/data/topology';
import { FLOW_SCENARIOS } from '@/data/flows';
import { useGalaxyStore } from '@/store/useGalaxyStore';
import { buildConnectionCurve } from './curves';

export function FlowPacket() {
  const mode = useGalaxyStore((s) => s.mode);
  const activeScenarioId = useGalaxyStore((s) => s.activeScenarioId);
  const flowStepIndex = useGalaxyStore((s) => s.flowStepIndex);
  const isFlowPlaying = useGalaxyStore((s) => s.isFlowPlaying);
  const flowSpeed = useGalaxyStore((s) => s.flowSpeed);
  const nextFlowStep = useGalaxyStore((s) => s.nextFlowStep);

  const packetRef = useRef<THREE.Group>(null);
  const progressRef = useRef(0);

  const activeStep = useMemo(() => {
    const scenario = FLOW_SCENARIOS.find((s) => s.id === activeScenarioId) ?? FLOW_SCENARIOS[0];
    return scenario.steps[flowStepIndex] ?? scenario.steps[0];
  }, [activeScenarioId, flowStepIndex]);

  const curve = useMemo(() => {
    if (!activeStep) return null;
    const fromNode = NODE_MAP[activeStep.fromNodeId];
    const toNode = NODE_MAP[activeStep.toNodeId];
    if (!fromNode || !toNode) return null;
    const conn = XROAD_CONNECTIONS.find((c) => c.id === activeStep.connectionId);
    return buildConnectionCurve(fromNode.position, toNode.position, conn?.arcHeight ?? 0.8);
  }, [activeStep]);

  useEffect(() => {
    progressRef.current = 0;
  }, [activeScenarioId, flowStepIndex]);

  useFrame((_, delta) => {
    if (mode !== 'flow' || !curve || !packetRef.current) return;

    const speedFactor = 0.32 * flowSpeed;
    if (isFlowPlaying) {
      progressRef.current += delta * speedFactor;
      if (progressRef.current >= 1) {
        progressRef.current = 0;
        nextFlowStep();
        return;
      }
    } else {
      // Gentle ping-pong loop along the active step so the direction stays clear when paused
      progressRef.current = (progressRef.current + delta * 0.25) % 1;
    }

    const point = curve.getPoint(progressRef.current);
    packetRef.current.position.copy(point);
  });

  if (mode !== 'flow' || !curve || !activeStep) return null;

  return (
    <group ref={packetRef}>
      <mesh>
        <sphereGeometry args={[0.22, 20, 20]} />
        <meshBasicMaterial color={activeStep.packetColor} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.42, 16, 16]} />
        <meshBasicMaterial
          color={activeStep.packetColor}
          transparent
          opacity={0.35}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <Html position={[0, 0.55, 0]} center distanceFactor={13} style={{ pointerEvents: 'none' }}>
        <div
          className="px-2 py-0.5 rounded-md bg-space-black/95 border text-[10px] font-mono font-semibold whitespace-nowrap shadow-lg"
          style={{ borderColor: activeStep.packetColor, color: activeStep.packetColor }}
        >
          {activeStep.packetLabel}
        </div>
      </Html>
    </group>
  );
}
