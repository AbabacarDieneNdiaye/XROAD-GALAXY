import * as THREE from 'three';

export function buildConnectionCurve(
  fromPos: [number, number, number],
  toPos: [number, number, number],
  arcHeight = 0.6
): THREE.QuadraticBezierCurve3 {
  const start = new THREE.Vector3(...fromPos);
  const end = new THREE.Vector3(...toPos);
  const mid = start.clone().add(end).multiplyScalar(0.5);
  mid.y += arcHeight;
  return new THREE.QuadraticBezierCurve3(start, mid, end);
}
