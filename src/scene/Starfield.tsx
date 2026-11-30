import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface StarfieldProps {
  performanceMode: boolean;
}

export function Starfield({ performanceMode }: StarfieldProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const ringsRef = useRef<THREE.Group>(null);

  const starCount = performanceMode ? 450 : 1400;

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(starCount * 3);
    const col = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color('#00C8FF'),
      new THREE.Color('#0066FF'),
      new THREE.Color('#6A3CFF'),
      new THREE.Color('#E2E8F0'),
    ];

    for (let i = 0; i < starCount; i++) {
      const radius = 18 + Math.random() * 48;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.7;
      pos[i * 3 + 2] = radius * Math.cos(phi);

      const chosen = palette[i % palette.length];
      col[i * 3] = chosen.r;
      col[i * 3 + 1] = chosen.g;
      col[i * 3 + 2] = chosen.b;
    }

    return { positions: pos, colors: col };
  }, [starCount]);

  useFrame((_, delta) => {
    if (pointsRef.current && !performanceMode) {
      pointsRef.current.rotation.y += delta * 0.012;
    }
    if (ringsRef.current && !performanceMode) {
      ringsRef.current.rotation.z += delta * 0.015;
    }
  });

  return (
    <group>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={starCount}
            array={positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={starCount}
            array={colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={performanceMode ? 0.14 : 0.12}
          vertexColors
          transparent
          opacity={0.78}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Orbital radar plane evoking GitHub Globe / Space dashboards */}
      <group ref={ringsRef} position={[0, -3.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        {[4.5, 8.2, 12.0].map((r, idx) => (
          <mesh key={r}>
            <ringGeometry args={[r - 0.018, r + 0.018, 96]} />
            <meshBasicMaterial
              color={idx === 1 ? '#00C8FF' : '#0066FF'}
              transparent
              opacity={idx === 1 ? 0.16 : 0.09}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
