import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import type { CameraPreset } from '@/types/xroad';
import { FLOW_SCENARIOS } from '@/data/flows';
import { useGalaxyStore } from '@/store/useGalaxyStore';
import { getMergedTopology, useBuilderStore } from '@/store/useBuilderStore';

const PRESET_VIEWS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  global: { pos: [0, 5.2, 15.8], target: [0, 0.6, 0.4] },
  client: { pos: [-9.5, 2.2, 9.2], target: [-5.2, -0.8, 2.2] },
  provider: { pos: [9.5, 2.2, 9.2], target: [5.2, -0.8, 2.2] },
  trust: { pos: [-1.5, 7.6, 6.8], target: [-1.2, 4.4, -0.5] },
  governance: { pos: [2.4, 6.0, 4.2], target: [1.1, 3.0, -3.8] },
};

export function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const cameraPreset = useGalaxyStore((s) => s.cameraPreset);
  const cameraNonce = useGalaxyStore((s) => s.cameraNonce);
  const selectedNodeId = useGalaxyStore((s) => s.selectedNodeId);
  const mode = useGalaxyStore((s) => s.mode);
  const followCam = useGalaxyStore((s) => s.followCam);
  const activeScenarioId = useGalaxyStore((s) => s.activeScenarioId);
  const flowStepIndex = useGalaxyStore((s) => s.flowStepIndex);
  const customNodes = useBuilderStore((s) => s.customNodes);
  const customConnections = useBuilderStore((s) => s.customConnections);
  const federationEnabled = useBuilderStore((s) => s.federationEnabled);

  const desiredPos = useRef(new THREE.Vector3(...PRESET_VIEWS.global.pos));
  const desiredTarget = useRef(new THREE.Vector3(...PRESET_VIEWS.global.target));
  const isAnimating = useRef(false);

  // React to explicit camera preset triggers
  useEffect(() => {
    const view = PRESET_VIEWS[cameraPreset];
    desiredPos.current.set(...view.pos);
    desiredTarget.current.set(...view.target);
    isAnimating.current = true;
  }, [cameraPreset, cameraNonce]);

  // Gently focus on selected node in explore/security/monitoring/builder modes
  useEffect(() => {
    if (
      !selectedNodeId ||
      mode === 'flow' ||
      mode === 'request' ||
      mode === 'troubleshoot' ||
      mode === 'governance' ||
      mode === 'quiz'
    )
      return;
    const { nodeMap } = getMergedTopology(customNodes, customConnections, federationEnabled);
    const node = nodeMap[selectedNodeId];
    if (!node) return;
    const [x, y, z] = node.position;
    desiredTarget.current.set(x, y, z);
    desiredPos.current.set(x + (x >= 0 ? 3.2 : -3.2), y + 2.4, z + 7.2);
    isAnimating.current = true;
  }, [selectedNodeId, mode, customNodes, customConnections, federationEnabled]);

  // Optional follow cam in Flow Simulator
  useEffect(() => {
    if (mode !== 'flow' || !followCam) return;
    const scenario = FLOW_SCENARIOS.find((s) => s.id === activeScenarioId) ?? FLOW_SCENARIOS[0];
    const step = scenario.steps[flowStepIndex];
    if (!step) return;
    const { nodeMap } = getMergedTopology(customNodes, customConnections, federationEnabled);
    const from = nodeMap[step.fromNodeId];
    const to = nodeMap[step.toNodeId];
    if (!from || !to) return;

    const midX = (from.position[0] + to.position[0]) / 2;
    const midY = (from.position[1] + to.position[1]) / 2;
    const midZ = (from.position[2] + to.position[2]) / 2;

    desiredTarget.current.set(midX, midY, midZ);
    desiredPos.current.set(midX, midY + 3.2, midZ + 9.5);
    isAnimating.current = true;
  }, [
    mode,
    followCam,
    activeScenarioId,
    flowStepIndex,
    customNodes,
    customConnections,
    federationEnabled,
  ]);

  useFrame((_, delta) => {
    if (!isAnimating.current || !controlsRef.current) return;
    const factor = Math.min(1, delta * 3.8);
    camera.position.lerp(desiredPos.current, factor);
    controlsRef.current.target.lerp(desiredTarget.current, factor);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.08 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.08
    ) {
      isAnimating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={4.5}
      maxDistance={32}
      maxPolarAngle={Math.PI * 0.78}
      onStart={() => {
        isAnimating.current = false;
      }}
    />
  );
}
