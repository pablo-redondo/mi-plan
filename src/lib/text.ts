/** Drops the emoji some plan.json labels start with; the UI draws its own icons. */
export function stripEmoji(text: string): string {
  return text.replace(/^[^\p{L}\p{N}]+/u, '');
}
