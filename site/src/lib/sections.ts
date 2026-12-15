// Derslerin bölümleri ("devreler"). Her dersin bölümü content/curriculum.json'daki `section` alanından gelir;
// burada yalnızca bölümlerin sırası ve başlık anahtarları (ui.ts) tutulur.
import type { UIKey } from '../i18n/ui';

export type SectionId = 'half1' | 'half2' | 'project';

export const sections: { id: SectionId; key: UIKey }[] = [
  { id: 'half1', key: 'section.half1' },
  { id: 'half2', key: 'section.half2' },
  { id: 'project', key: 'section.project' },
];

export function groupBySection<T extends { section: SectionId }>(items: T[]) {
  return sections
    .map((s) => ({ ...s, items: items.filter((i) => i.section === s.id) }))
    .filter((g) => g.items.length > 0);
}
