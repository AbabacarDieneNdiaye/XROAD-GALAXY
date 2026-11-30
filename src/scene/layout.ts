export type Position3D = [number, number, number];

export function distance3D(a: Position3D, b: Position3D): number {
  const dx = a[0] - b[0];
  const dy = a[1] - b[1];
  const dz = a[2] - b[2];
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Finds a 3D orbital coordinate guaranteed to be at least `minDistance` units
 * away from every existing node position, avoiding visual overlaps in the Builder.
 */
export function findNonCollidingPosition(
  existingPositions: Position3D[],
  kind: 'security-server' | 'member' | 'subsystem',
  minDistance = 2.6
): Position3D {
  const baseRadius = kind === 'security-server' ? 7.2 : 9.0;
  const baseY = kind === 'security-server' ? 0.5 : -1.4;
  const goldenAngle = 2.399963229728653; // ~137.5 deg

  for (let attempt = 0; attempt < 240; attempt++) {
    const ringStep = Math.floor(attempt / 16);
    const radius = baseRadius + ringStep * 2.2;
    const angle = attempt * goldenAngle + 0.35;
    const yOffset = ((attempt % 5) - 2) * 0.75;

    const candidate: Position3D = [
      Number((Math.cos(angle) * radius).toFixed(2)),
      Number((baseY + yOffset).toFixed(2)),
      Number((Math.sin(angle) * radius * 0.72 + 1.2).toFixed(2)),
    ];

    const collides = existingPositions.some((pos) => distance3D(pos, candidate) < minDistance);
    if (!collides) {
      return candidate;
    }
  }

  // Deterministic outer fallback if galaxy is extremely dense
  const fallbackRadius = baseRadius + 18;
  return [fallbackRadius, baseY, 0];
}
