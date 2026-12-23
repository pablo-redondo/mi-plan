import type { IconName } from '../components/Icon';
import type { ShiftKey } from '../types/plan';

export const SHIFTS: { key: ShiftKey; icon: IconName; label: string }[] = [
  { key: 't', icon: 'sunset', label: 'Tarde' },
  { key: 'm', icon: 'sunrise', label: 'Mañana' },
  { key: 'n', icon: 'moon', label: 'Noche' },
  { key: 'l', icon: 'bolt', label: 'Libre' },
];
