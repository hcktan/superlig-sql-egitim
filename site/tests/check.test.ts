// Çalıştırma: npm test   (Node 22.6+ TypeScript'i doğrudan çalıştırır)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareResults } from '../src/scripts/check.ts';
import { explainError } from '../src/scripts/errors.ts';

const want = { columns: ['a', 'b'], rows: [[1, 'x'], [2, 'y'], [3, null]] };
const shuffled = { columns: ['p', 'q'], rows: [[3, null], [1, 'x'], [2, 'y']] };

test('sırasız: satır sırası ve sütun adları önemsiz', () => {
  assert.deepEqual(compareResults(shuffled, want, false), { ok: true });
});
test('sıralı: aynı değerler farklı sırada → order', () => {
  assert.deepEqual(compareResults(shuffled, want, true), { ok: false, reason: 'order' });
  assert.deepEqual(compareResults(want, want, true), { ok: true });
});
test('sütun ve satır sayısı', () => {
  assert.equal(compareResults({ columns: ['a'], rows: [[1], [2], [3]] }, want, false).reason, 'colCount');
  assert.equal(compareResults({ columns: ['a', 'b'], rows: [[1, 'x']] }, want, false).reason, 'rowCount');
});
test('sütun sırası yanlış → values', () => {
  const swapped = { columns: ['b', 'a'], rows: want.rows.map(([a, b]) => [b, a]) };
  assert.equal(compareResults(swapped, want, false).reason, 'values');
});
test('NULL ile "NULL" metni ayrı; 3 ile 3.0 aynı', () => {
  assert.equal(compareResults({ columns: ['a'], rows: [['NULL']] }, { columns: ['a'], rows: [[null]] }, false).ok, false);
  assert.equal(compareResults({ columns: ['a'], rows: [[3.0]] }, { columns: ['a'], rows: [[3]] }, false).ok, true);
});
test('tablo dönmeyen sorgu', () => {
  assert.equal(compareResults(null, want, false).reason, 'noTable');
});
test('hata mesajları', () => {
  assert.deepEqual(explainError('no such column: ev_sahbi'), { key: 'err.noColumn', x: 'ev_sahbi' });
  assert.deepEqual(explainError('no such table: takim'), { key: 'err.noTable', x: 'takim' });
  assert.equal(explainError('incomplete input').key, 'err.incomplete');
  assert.equal(explainError('weird').key, 'err.generic');
});
