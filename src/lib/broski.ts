import type { Session } from '../types/diary';
import { maxKg } from '../types/diary';

const FEEL_EMOJI = { easy: '😊', good: '💪', hard: '🔥' } as const;

export function generateBroskiMessage(session: Session, prevSession: Session | null): string {
  const d = new Date(session.date);
  const dateStr = `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;

  let msg = '📊 SESIÓN DE ENTRENO\n';
  msg += '━━━━━━━━━━━━━━━━━━━━\n';
  msg += `📅 ${dateStr} · ${session.day}\n\n`;

  for (const ex of session.exercises) {
    msg += `▸ ${ex.name}\n`;
    ex.series.forEach((s, i) => {
      msg += `  S${i + 1}: ${s.kg}kg × ${s.reps}reps ${FEEL_EMOJI[s.feel]}\n`;
    });
  }

  if (prevSession) {
    msg += '\n📈 VS sesión anterior:\n';
    for (const ex of session.exercises) {
      const prev = prevSession.exercises.find((e) => e.id === ex.id);
      if (!prev) continue;
      const curMax = maxKg(ex.series);
      const prevMax = maxKg(prev.series);
      if (curMax > prevMax) msg += `  ↑ ${ex.name}: ${prevMax} → ${curMax}kg 🏆\n`;
      else if (curMax < prevMax) msg += `  ↓ ${ex.name}: ${prevMax} → ${curMax}kg\n`;
      else msg += `  = ${ex.name}: ${curMax}kg\n`;
    }
  }

  msg += '\nBroski, analiza esta sesión y dime qué ajustar para la próxima.';
  return msg;
}
