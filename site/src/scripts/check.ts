// Cevap kontrolü: sorgu METNİ değil, SONUÇ karşılaştırılır.
// Sütun ADLARI karşılaştırılmaz (takma ad kullanan da doğru sayılır); sütun SIRASI ve değerler karşılaştırılır.
import type { ResultSet } from './engine';

export type CheckOutcome =
  | { ok: true }
  | { ok: false; reason: 'noTable' }
  | { ok: false; reason: 'colCount' | 'rowCount'; got: number; want: number }
  | { ok: false; reason: 'values' | 'order' };

function norm(v: unknown): string {
  if (v === null || v === undefined) return '\u0000NULL';
  if (typeof v === 'number') {
    // 3 ile 3.0 aynı; kayan nokta gürültüsünü yuvarla.
    return Number.isInteger(v) ? String(v) : String(Math.round(v * 1e9) / 1e9);
  }
  if (v instanceof Uint8Array) return `\u0000BLOB:${Array.from(v).join(',')}`;
  return String(v);
}

const rowKey = (row: unknown[]) => JSON.stringify(row.map(norm));

export function compareResults(got: ResultSet | null, want: ResultSet, ordered: boolean): CheckOutcome {
  if (!got) return { ok: false, reason: 'noTable' };
  if (got.columns.length !== want.columns.length)
    return { ok: false, reason: 'colCount', got: got.columns.length, want: want.columns.length };
  if (got.rows.length !== want.rows.length)
    return { ok: false, reason: 'rowCount', got: got.rows.length, want: want.rows.length };

  const g = got.rows.map(rowKey);
  const w = want.rows.map(rowKey);
  if (ordered && g.every((k, i) => k === w[i])) return { ok: true };

  const gs = [...g].sort();
  const ws = [...w].sort();
  const sameMultiset = gs.every((k, i) => k === ws[i]);
  if (!sameMultiset) return { ok: false, reason: 'values' };
  return ordered ? { ok: false, reason: 'order' } : { ok: true };
}
