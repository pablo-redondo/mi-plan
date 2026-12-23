import { Icon, type IconName } from './Icon';

// plan.json marks its rows with emoji. They render differently on every OS, so
// the known ones map to the app's own icons; a new one still shows as emoji.
const EMOJI_ICONS: Record<string, IconName> = {
  '🌇': 'sunset',
  '🌅': 'sunrise',
  '🌙': 'moon',
  '⚡': 'bolt',
  '☀️': 'sun',
  '🏋️': 'dumbbell',
  '🍕': 'utensils',
  '📸': 'camera',
  '🌟': 'star',
  '🟢': 'star',
  '💥': 'spark',
  '⏰': 'clock',
  '⚖️': 'scale',
  '📏': 'ruler',
  '🍱': 'tupper',
  '🥚': 'egg',
  '🥛': 'milk',
  '🥜': 'jar',
  '✓': 'check',
  '✗': 'cross',
  '❌': 'cross',
};

export function PlanIcon({ emoji, className = 'size-5' }: { emoji: string; className?: string }) {
  const name = EMOJI_ICONS[emoji];
  return name ? <Icon name={name} className={className} /> : <span aria-hidden="true">{emoji}</span>;
}
