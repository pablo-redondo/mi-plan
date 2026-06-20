import type { CSSProperties } from 'react';

export function parseStyle(style: string): CSSProperties {
  const result: Record<string, string> = {};
  for (const decl of style.split(';')) {
    const [prop, ...rest] = decl.split(':');
    if (!prop || rest.length === 0) continue;
    const camel = prop.trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    result[camel] = rest.join(':').trim();
  }
  return result as CSSProperties;
}
