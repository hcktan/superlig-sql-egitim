// Tarayıcıda SQLite (sql.js). Veri tabanı sayfa başına bir kez yüklenir ve salt okunur açılır.
import initSqlJs, { type Database, type QueryExecResult } from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url';

export interface ResultSet {
  columns: string[];
  rows: unknown[][];
}

export interface TableInfo {
  name: string;
  rowCount: number;
  columns: { name: string; type: string }[];
}

let dbPromise: Promise<Database> | null = null;

export function loadDatabase(url: string): Promise<Database> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const [SQL, buf] = await Promise.all([
        initSqlJs({ locateFile: () => wasmUrl }),
        fetch(url).then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
          return r.arrayBuffer();
        }),
      ]);
      const db = new SQL.Database(new Uint8Array(buf));
      // Kullanıcı sorguları veriyi değiştiremesin (DROP, DELETE, UPDATE…).
      db.run('PRAGMA query_only = ON;');
      return db;
    })();
  }
  return dbPromise;
}

/** Sorguyu çalıştırır; birden çok ifade varsa SON tablo sonucunu döndürür. */
export function runQuery(db: Database, sql: string): ResultSet | null {
  const results: QueryExecResult[] = db.exec(sql);
  const last = results[results.length - 1];
  return last ? { columns: last.columns, rows: last.values } : null;
}

/** Şema paneli için tablo ve sütun listesi. `_` ile başlayan iç tablolar gizlenir. */
export function readSchema(db: Database): TableInfo[] {
  const tables = runQuery(
    db,
    "SELECT name FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '\\_%' ESCAPE '\\' ORDER BY name",
  );
  if (!tables) return [];
  return tables.rows.map(([name]) => {
    const n = String(name);
    const q = n.replace(/"/g, '""');
    const cols = runQuery(db, `PRAGMA table_info("${q}")`);
    const count = runQuery(db, `SELECT COUNT(*) FROM "${q}"`);
    return {
      name: n,
      rowCount: Number(count?.rows[0]?.[0] ?? 0),
      columns: (cols?.rows ?? []).map((r) => ({ name: String(r[1]), type: String(r[2] || '') })),
    };
  });
}

/** Örnek veri tabanında `_ornek` tablosunda bir not bulunur; gerçek veri tabanında yoktur. */
export function sampleNote(db: Database): string | null {
  try {
    const r = runQuery(db, 'SELECT not_metni FROM _ornek LIMIT 1');
    return r?.rows[0]?.[0] != null ? String(r.rows[0][0]) : null;
  } catch {
    return null;
  }
}
