// Derslerin bölümleri ("devreler"). Yalnızca görünüm içindir: ders listesinde ve ana sayfa
// haritasında başlık olarak kullanılır. Ders numarası aralığına göre gruplanır.
import type { UIKey } from '../i18n/ui';

export interface Section {
  key: UIKey;
  from: number;
  to: number;
}

export const sections: Section[] = [
  { key: 'section.half1', from: 0, to: 6 },
  { key: 'section.half2', from: 7, to: 12 },
  { key: 'section.project', from: 13, to: 99 },
];

export function groupBySection<T extends { number: number }>(items: T[]) {
  return sections
    .map((s) => ({ ...s, items: items.filter((i) => i.number >= s.from && i.number <= s.to) }))
    .filter((g) => g.items.length > 0);
}
