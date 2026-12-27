/**
 * Font sizes are scaled to the phone by createStyles and z() in ./scale, so these
 * pass the design size through. Kept because older screens call them.
 */
export function rf(size: number): number {
  return size;
}

export function rlh(lineHeight: number): number {
  return lineHeight;
}
