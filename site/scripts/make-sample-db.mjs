// ÖRNEK veri tabanı üretici (gerçek veri değil, sadece prototip için).
//
// Gerçek veri tabanları `data/build/superlig_tr.db` ve `data/build/superlig_en.db`
// hazır olunca bu betiğe gerek kalmaz: o dosyaları `site/public/db/` altına kopyalayın
// (bkz. README.md).
//
// Satırlar OpenML 43841 ham verisinden (data/raw/superlig.arff) alınmıştır:
// 2019-20 sezonunun 1. ve 2. haftası, 18 maç. Takım adlarının Türkçe yazımı bu betikte
// elle verilmiştir; gerçek veri tabanındaki yazım veri hazırlığı oturumunun kararıdır.
// Takım bilgileri (şehir, kuruluş yılı, renkler) kaynaklı doğrulama gerektirdiği için
// BOŞ (NULL) bırakılmıştır.
//
// Çalıştırma:  npm run sample-db

import initSqlJs from 'sql.js';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '..', 'public', 'db');

// tarih, sezon, hafta, ev, dep, ev_gol, dep_gol, ev_gol_iy, dep_gol_iy, ev_kirmizi, dep_kirmizi, seyircili, tarafsiz
const rows = [
  ['2019-08-16', 1, 'Denizlispor', 'Galatasaray', 2, 0, 0, 0, 0, 1, 1, 0],
  ['2019-08-17', 1, 'Gençlerbirliği', 'Çaykur Rizespor', 0, 1, 0, 0, 1, 0, 1, 0],
  ['2019-08-17', 1, 'Kayserispor', 'Alanyaspor', 0, 1, 0, 0, 0, 0, 1, 0],
  ['2019-08-17', 1, 'Sivasspor', 'Beşiktaş', 3, 0, 1, 0, 0, 0, 1, 0],
  ['2019-08-18', 1, 'Göztepe', 'Antalyaspor', 0, 1, 0, 1, 0, 0, 1, 0],
  ['2019-08-18', 1, 'Yeni Malatyaspor', 'Başakşehir FK', 3, 0, 0, 0, 0, 1, 1, 0],
  ['2019-08-18', 1, 'Konyaspor', 'MKE Ankaragücü', 0, 0, 0, 0, 0, 0, 1, 0],
  ['2019-08-18', 1, 'Kasımpaşa', 'Trabzonspor', 1, 1, 1, 1, 0, 0, 1, 0],
  ['2019-08-19', 1, 'Fenerbahçe', 'Gaziantep FK', 5, 0, 3, 0, 0, 0, 1, 0],
  ['2019-08-23', 2, 'Beşiktaş', 'Göztepe', 3, 0, 1, 0, 0, 0, 1, 0],
  ['2019-08-24', 2, 'MKE Ankaragücü', 'Kayserispor', 1, 1, 0, 0, 0, 0, 1, 0],
  ['2019-08-24', 2, 'Başakşehir FK', 'Fenerbahçe', 1, 2, 1, 0, 0, 0, 1, 0],
  ['2019-08-24', 2, 'Alanyaspor', 'Kasımpaşa', 4, 1, 1, 1, 0, 0, 1, 0],
  ['2019-08-25', 2, 'Antalyaspor', 'Denizlispor', 0, 2, 0, 1, 0, 0, 1, 0],
  ['2019-08-25', 2, 'Çaykur Rizespor', 'Sivasspor', 2, 1, 0, 0, 0, 0, 1, 0],
  ['2019-08-25', 2, 'Trabzonspor', 'Yeni Malatyaspor', 2, 1, 1, 0, 0, 0, 1, 0],
  ['2019-08-25', 2, 'Galatasaray', 'Konyaspor', 1, 1, 0, 0, 1, 0, 1, 0],
  ['2019-08-26', 2, 'Gaziantep FK', 'Gençlerbirliği', 4, 1, 2, 0, 0, 2, 1, 0],
];

const teams = [...new Set(rows.flatMap((r) => [r[2], r[3]]))].sort((a, b) =>
  a.localeCompare(b, 'tr'),
);

// Şema adları. Türkçe adlar CLAUDE.md'den; İngilizce adlar GEÇİCİDİR
// (veri hazırlığı oturumu kesinleştirecek).
const schemas = {
  tr: {
    file: 'superlig_tr.db',
    teams: { table: 'takimlar', cols: ['ad', 'sehir', 'kurulus_yili', 'renkler'] },
    matches: {
      table: 'maclar',
      cols: ['mac_id', 'tarih', 'sezon', 'hafta', 'ev_sahibi', 'deplasman', 'ev_gol', 'dep_gol',
        'ev_gol_iy', 'dep_gol_iy', 'ev_kirmizi', 'dep_kirmizi', 'seyircili', 'tarafsiz_saha'],
    },
    note: '2019-20 sezonunun ilk iki haftasından 18 maçlık küçük bir örnek. Gerçek veri tabanı değildir.',
  },
  en: {
    file: 'superlig_en.db',
    teams: { table: 'teams', cols: ['name', 'city', 'founded', 'colors'] },
    matches: {
      table: 'matches',
      cols: ['match_id', 'date', 'season', 'week', 'home_team', 'away_team', 'home_goals', 'away_goals',
        'home_goals_ht', 'away_goals_ht', 'home_red', 'away_red', 'has_fans', 'neutral_venue'],
    },
    note: 'A small sample of 18 matches from the first two weeks of the 2019-20 season. Not the real database.',
  },
};

const SQL = await initSqlJs();
mkdirSync(outDir, { recursive: true });

for (const s of Object.values(schemas)) {
  const db = new SQL.Database();
  const [tAd, tSehir, tYil, tRenk] = s.teams.cols;
  db.run(`CREATE TABLE ${s.teams.table} (
    ${tAd} TEXT PRIMARY KEY,
    ${tSehir} TEXT,
    ${tYil} INTEGER,
    ${tRenk} TEXT
  )`);
  const m = s.matches.cols;
  db.run(`CREATE TABLE ${s.matches.table} (
    ${m[0]} INTEGER PRIMARY KEY,
    ${m[1]} TEXT NOT NULL,
    ${m[2]} TEXT NOT NULL,
    ${m[3]} INTEGER,
    ${m[4]} TEXT NOT NULL REFERENCES ${s.teams.table}(${tAd}),
    ${m[5]} TEXT NOT NULL REFERENCES ${s.teams.table}(${tAd}),
    ${m[6]} INTEGER, ${m[7]} INTEGER,
    ${m[8]} INTEGER, ${m[9]} INTEGER,
    ${m[10]} INTEGER, ${m[11]} INTEGER,
    ${m[12]} INTEGER, ${m[13]} INTEGER
  )`);
  // Sitenin "örnek veri" uyarısını göstermesi için işaret tablosu.
  // `_` ile başlayan tablolar şema panelinde gizlenir. Gerçek veri tabanında bu tablo yoktur.
  db.run('CREATE TABLE _ornek (not_metni TEXT)');
  db.run('INSERT INTO _ornek VALUES (?)', [s.note]);

  for (const t of teams) db.run(`INSERT INTO ${s.teams.table} (${tAd}) VALUES (?)`, [t]);

  const ins = db.prepare(`INSERT INTO ${s.matches.table} VALUES (${m.map(() => '?').join(',')})`);
  rows.forEach((r, i) => {
    const [tarih, hafta, ev, dep, eg, dg, egi, dgi, ek, dk, sey, taraf] = r;
    ins.run([i + 1, tarih, '2019-20', hafta, ev, dep, eg, dg, egi, dgi, ek, dk, sey, taraf]);
  });
  ins.free();

  writeFileSync(join(outDir, s.file), Buffer.from(db.export()));
  db.close();
  console.log(`yazıldı: public/db/${s.file}`);
}
