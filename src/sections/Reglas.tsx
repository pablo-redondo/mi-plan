import plan from '../data/plan.json';
import type { PlanData } from '../types/plan';
import { SectionLabel } from '../components/SectionLabel';
import { RuleList } from '../components/RuleList';

const data = plan as unknown as PlanData;

export function Reglas() {
  return (
    <div className="p-4">
      <SectionLabel>Las reglas inamovibles</SectionLabel>
      <RuleList rules={data.reglas.inamovibles} />

      <SectionLabel>Cómo medir el progreso</SectionLabel>
      <RuleList rules={data.reglas.progreso} />

      <SectionLabel>Tuppers rápidos para el turno</SectionLabel>
      <RuleList rules={data.reglas.tuppers} />
    </div>
  );
}
