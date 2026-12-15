// SQLite hata mesajlarını yeni başlayanın anlayacağı Türkçe/İngilizce metne çevirir.
// Ham mesaj da her zaman gösterilir (arama yapmak isteyen için).
import type { UIKey } from '../i18n/ui';

export interface FriendlyError {
  key: UIKey;
  x?: string;
}

const rules: [RegExp, UIKey][] = [
  [/no such table: (\S+)/i, 'err.noTable'],
  [/no such column: (\S+)/i, 'err.noColumn'],
  [/near "([^"]*)": syntax error/i, 'err.syntaxNear'],
  [/incomplete input/i, 'err.incomplete'],
  [/no tables specified/i, 'err.noTablesSpecified'],
  [/ambiguous column name: (\S+)/i, 'err.ambiguous'],
  [/attempt to write a readonly database|query_only/i, 'err.readonly'],
  [/no such function: (\S+)/i, 'err.noSuchFunction'],
  [/unrecognized token: "?([^"]*)"?/i, 'err.syntaxNear'],
];

export function explainError(message: string): FriendlyError {
  for (const [re, key] of rules) {
    const m = message.match(re);
    if (m) return { key, x: m[1] };
  }
  return { key: 'err.generic' };
}
