/** Drops the emoji some plan.json labels start with; the UI draws its own icons. */
export function stripEmoji(text: string): string {
  return text.replace(/^[^\p{L}\p{N}]+/u, '');
}

/** "21 dic"; the year only when it isn't this one. */
export function shortDate(iso: string, now = new Date()): string {
  const date = new Date(iso);
  const sameYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: sameYear ? undefined : 'numeric' });
}
