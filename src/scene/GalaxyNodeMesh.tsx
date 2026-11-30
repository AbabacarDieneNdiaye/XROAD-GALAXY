import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { XRoadNode } from '@/types/xroad';
import { useGalaxyStore } from '@/store/useGalaxyStore';

interface GalaxyNodeMeshProps {
  node: XRoadNode;
  isActiveInFlow: boolean;
  isAlertNode?: boolean;
  isDimmed: boolean;
  performanceMode: boolean;
}

export function GalaxyNodeMesh({
  node,
  isActiveInFlow,
  isAlertNode = false,
  isDimmed,
  performanceMode,
}: GalaxyNodeMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const scaleTargetRef = useRef(new THREE.Vector3());

  const selectedNodeId = useGalaxyStore((s) => s.selectedNodeId);
  const hoveredNodeId = useGalaxyStore((s) => s.hoveredNodeId);
  const language = useGalaxyStore((s) => s.language);
  const mode = useGalaxyStore((s) => s.mode);
  const selectNode = useGalaxyStore((s) => s.selectNode);
  const hoverNode = useGalaxyStore((s) => s.hoverNode);

  const isSelected = selectedNodeId === node.id;
  const isHovered = hoveredNodeId === node.id;
  const isHighlighted = isSelected || isHovered || isActiveInFlow || isAlertNode;
  const activeColor = isAlertNode ? '#FF4B4B' : node.color;

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (coreRef.current && !performanceMode) {
      coreRef.current.rotation.y += delta * (node.type === 'central-server' ? 0.45 : 0.25);
      if (node.category === 'trust') {
        coreRef.current.rotation.x = Math.sin(t * 0.8) * 0.2;
      }
    }
    if (ringRef.current && !performanceMode) {
      ringRef.current.rotation.z -= delta * 0.55;
      ringRef.current.rotation.x = Math.PI / 2.3 + Math.sin(t * 0.7) * 0.1;
    }
    if (haloRef.current && !performanceMode) {
      const pulse = 1 + Math.sin(t * 3) * (isHighlighted ? 0.14 : 0.05);
      haloRef.current.scale.setScalar(pulse);
    }
    if (groupRef.current) {
      const targetScale = node.scale * (isHighlighted ? 1.15 : isDimmed ? 0.88 : 1);
      scaleTargetRef.current.set(targetScale, targetScale, targetScale);
      groupRef.current.scale.lerp(scaleTargetRef.current, Math.min(1, delta * 8));
    }
  });

  const opacity = isDimmed ? 0.28 : 1;
  const emissiveIntensity = isHighlighted ? 1.15 : isDimmed ? 0.18 : 0.55;
  const showFullName =
    isSelected ||
    isHovered ||
    isActiveInFlow ||
    isAlertNode ||
    (!performanceMode &&
      (node.type === 'central-server' || node.type === 'security-server'));
  const showLabel = !performanceMode || isHighlighted || !isDimmed;

  return (
    <group ref={groupRef} position={node.position} scale={node.scale}>
      {/* Core Geometry per X-Road component type */}
      <mesh
        ref={coreRef}
        onClick={(e) => {
          e.stopPropagation();
          selectNode(node.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          hoverNode(node.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          hoverNode(null);
          document.body.style.cursor = 'auto';
        }}
      >
        {node.type === 'central-server' && <icosahedronGeometry args={[0.72, 1]} />}
        {node.type === 'configuration-proxy' && <octahedronGeometry args={[0.55, 0]} />}
        {node.category === 'trust' && <octahedronGeometry args={[0.54, 0]} />}
        {node.type === 'security-server' && <cylinderGeometry args={[0.56, 0.56, 0.76, 6]} />}
        {(node.type === 'member' || node.type === 'subsystem') && <sphereGeometry args={[0.45, 24, 24]} />}
        {node.type === 'information-system' && <boxGeometry args={[0.68, 0.54, 0.68]} />}

        <meshStandardMaterial
          color={activeColor}
          emissive={activeColor}
          emissiveIntensity={emissiveIntensity}
          metalness={0.45}
          roughness={0.22}
          transparent
          opacity={opacity}
        />
      </mesh>

      {/* Wireframe cyber shell on key servers */}
      {!performanceMode && (node.type === 'central-server' || node.type === 'security-server') && (
        <mesh scale={1.18}>
          {node.type === 'central-server' ? (
            <icosahedronGeometry args={[0.72, 1]} />
          ) : (
            <cylinderGeometry args={[0.56, 0.56, 0.76, 6]} />
          )}
          <meshBasicMaterial
            color={node.accentColor}
            wireframe
            transparent
            opacity={isHighlighted ? 0.5 : 0.22}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Orbital gyro ring */}
      {(node.type === 'central-server' ||
        node.type === 'security-server' ||
        node.category === 'trust') && (
        <mesh ref={ringRef} rotation={[Math.PI / 2.3, 0, 0]}>
          <torusGeometry args={[0.98, 0.024, 12, 48]} />
          <meshBasicMaterial
            color={mode === 'security' ? '#00D26A' : node.accentColor}
            transparent
            opacity={isHighlighted ? 0.85 : isDimmed ? 0.12 : 0.42}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Soft radial glow halo */}
      <mesh ref={haloRef}>
        <sphereGeometry args={[0.92, 16, 16]} />
        <meshBasicMaterial
          color={isAlertNode ? '#FF4B4B' : isActiveInFlow ? '#00C8FF' : node.color}
          transparent
          opacity={isHighlighted ? 0.24 : isDimmed ? 0.02 : 0.08}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Security certificate badge count in Security View */}
      {mode === 'security' && node.certificates.length > 0 && !isDimmed && (
        <Html position={[0.75, 0.75, 0]} center distanceFactor={14} style={{ pointerEvents: 'none' }}>
          <div className="px-1.5 py-0.5 rounded-full bg-xroad-green/20 border border-xroad-green/70 text-[10px] font-mono font-semibold text-xroad-green whitespace-nowrap shadow-glow-green">
            {node.certificates.length} X.509
          </div>
        </Html>
      )}

      {/* Node Label */}
      {showLabel && (
        <Html
          position={[0, -0.95, 0]}
          center
          distanceFactor={15}
          style={{ pointerEvents: 'none' }}
        >
          <div
            className={`transition-all duration-200 select-none text-center ${
              isDimmed ? 'opacity-30' : 'opacity-100'
            }`}
          >
            <div
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] font-display font-medium whitespace-nowrap ${
                isSelected
                  ? 'bg-space-panel/95 border-xroad-cyan text-white shadow-glow-cyan'
                  : isAlertNode
                    ? 'bg-space-panel/95 border-xroad-red text-red-200 shadow-glow-red'
                    : isActiveInFlow
                      ? 'bg-space-panel/95 border-xroad-green text-xroad-green shadow-glow-green'
                      : 'bg-space-black/80 border-slate-700/70 text-slate-200'
              }`}
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: activeColor }}
              />
              <span className="font-mono text-[10px] text-xroad-cyan/90">{node.code}</span>
              {showFullName && (
                <span className="max-w-[140px] truncate">{node.name[language]}</span>
              )}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
