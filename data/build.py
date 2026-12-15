#!/usr/bin/env python3
"""Süper Lig ham verisinden ders veri tabanlarını üretir.

Kullanım (data/ klasöründen ya da herhangi bir yerden):

    python3 data/build.py                # ham veri yoksa indirir, iki veri tabanını üretir, doğrular
    python3 data/build.py --yeniden-indir

Girdi:
    raw/superlig.arff        OpenML 43841 (CC0), yoksa indirilir
    takim_adlari.csv         ham takım adı -> Türkçe yazım (elle kontrol edilir)
    takimlar_kaynak.csv      takım bilgileri + Wikidata QID (fetch_wikidata.py üretir)
Çıktı:
    build/superlig_tr.db     maclar, takimlar
    build/superlig_en.db     matches, teams
    build/dogrulama.txt      doğrulama çıktısı

Sadece Python standart kütüphanesi kullanılır.
"""
import argparse
import csv
import gzip
import hashlib
import os
import random
import re
import sqlite3
import sys
import urllib.request
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
RAW_DIR = os.path.join(HERE, "raw")
RAW_PATH = os.path.join(RAW_DIR, "superlig.arff")
BUILD_DIR = os.path.join(HERE, "build")
NAME_MAP_PATH = os.path.join(HERE, "takim_adlari.csv")
TEAMS_PATH = os.path.join(HERE, "takimlar_kaynak.csv")

ARFF_URL = ("https://openml.org/data/v1/download/22102666/"
            "Turkish-Super-League-Matches-(1959-2021).arff")
# 2026-12-15'te indirilen dosyanın özeti. Değişirse uyarı verilir (kaynak güncellenmiş olabilir).
ARFF_SHA256 = "7bc6376ddd6ec7d11fac8b81a05124af4467cc98497524b6ccb7186c843f62bd"

# İlk sürümde yarım sezon yok: Season=2020 (2020-21) çıkarılır.
EXCLUDED_SEASONS = {2020}

# Ham sütun adı -> (Türkçe ad, İngilizce ad). Sıra, tablolardaki sütun sırasıdır.
MATCH_COLUMNS = [
    # (tr, en, tip)
    ("mac_id", "match_id", "INTEGER PRIMARY KEY"),
    ("tarih", "date", "TEXT NOT NULL"),
    ("sezon", "season", "TEXT NOT NULL"),
    ("hafta", "week", "INTEGER NOT NULL"),
    ("ev_sahibi", "home_team", "TEXT NOT NULL"),
    ("deplasman", "away_team", "TEXT NOT NULL"),
    ("ev_gol", "home_goals", "INTEGER NOT NULL"),
    ("dep_gol", "away_goals", "INTEGER NOT NULL"),
    ("ev_gol_iy", "home_goals_ht", "INTEGER"),
    ("dep_gol_iy", "away_goals_ht", "INTEGER"),
    ("ev_kirmizi", "home_red", "INTEGER NOT NULL"),
    ("dep_kirmizi", "away_red", "INTEGER NOT NULL"),
    ("seyircili", "has_fans", "INTEGER NOT NULL"),
    ("tarafsiz_saha", "neutral_venue", "INTEGER NOT NULL"),
]

TEAM_COLUMNS = [
    ("ad", "name", "TEXT PRIMARY KEY"),
    ("sehir", "city", "TEXT"),
    ("kurulus_yili", "founded", "INTEGER"),
    ("renkler", "colors", "TEXT"),
]


# ---------------------------------------------------------------- okuma

def download(force=False):
    if os.path.exists(RAW_PATH) and not force:
        return
    os.makedirs(RAW_DIR, exist_ok=True)
    print(f"İndiriliyor: {ARFF_URL}")
    req = urllib.request.Request(ARFF_URL, headers={"User-Agent": "superlig-sql-ders-verisi/1.0"})
    with urllib.request.urlopen(req, timeout=120) as r:
        data = r.read()
    tmp = RAW_PATH + ".part"
    with open(tmp, "wb") as f:
        f.write(data)
    os.replace(tmp, RAW_PATH)


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def read_arff(path=RAW_PATH):
    """ARFF'i okur; her satırı ham sütun adlarıyla bir sözlük olarak döndürür (dosya sırasıyla)."""
    with open(path, encoding="utf-8") as f:
        lines = f.read().splitlines()
    attrs, data_start = [], None
    for i, line in enumerate(lines):
        s = line.strip()
        if s.upper().startswith("@ATTRIBUTE"):
            attrs.append(s.split()[1])
        elif s.upper() == "@DATA":
            data_start = i + 1
            break
    if data_start is None:
        sys.exit("ARFF içinde @DATA bulunamadı")
    body = [l for l in lines[data_start:] if l.strip() and not l.startswith("%")]
    rows = []
    for n, rec in enumerate(csv.reader(body, quotechar="'", skipinitialspace=False)):
        if len(rec) != len(attrs):
            sys.exit(f"ARFF satırı {n}: {len(rec)} alan var, {len(attrs)} bekleniyordu: {rec}")
        if "?" in rec:
            sys.exit(f"ARFF satırı {n}: eksik değer (?) var: {rec}")
        row = dict(zip(attrs, rec))
        row["_sira"] = n  # dosyadaki sıra (0'dan)
        rows.append(row)
    return rows


def normalize_date(s):
    """YYYY-AA-GG ya da GG/AA/YYYY -> YYYY-AA-GG."""
    if re.fullmatch(r"\d{4}-\d{2}-\d{2}", s):
        return s
    m = re.fullmatch(r"(\d{2})/(\d{2})/(\d{4})", s)
    if m:
        return f"{m.group(3)}-{m.group(2)}-{m.group(1)}"
    raise ValueError(f"tanınmayan tarih biçimi: {s!r}")


def season_label(start_year):
    return f"{start_year}-{(start_year + 1) % 100:02d}"


def load_name_map():
    with open(NAME_MAP_PATH, encoding="utf-8", newline="") as f:
        m = {r["ham_ad"]: r["ad"] for r in csv.DictReader(f)}
    if len(set(m.values())) != len(m):
        sys.exit("takim_adlari.csv: iki ham ad aynı Türkçe ada eşlenmiş")
    return m


def load_teams():
    with open(TEAMS_PATH, encoding="utf-8", newline="") as f:
        return {r["ad"]: r for r in csv.DictReader(f)}


# ---------------------------------------------------------------- dönüştürme

def build_matches(raw_rows, name_map):
    unknown = sorted({r[k] for r in raw_rows for k in ("home", "visitor")} - set(name_map))
    if unknown:
        sys.exit(f"takim_adlari.csv içinde olmayan ham takım adları: {unknown}")
    kept = []
    for r in raw_rows:
        season = int(r["Season"])
        if season in EXCLUDED_SEASONS:
            continue
        kept.append({
            "_sira": r["_sira"],
            "tarih": normalize_date(r["Date"]),
            "sezon": season_label(season),
            "hafta": int(r["Week"]),
            "ev_sahibi": name_map[r["home"]],
            "deplasman": name_map[r["visitor"]],
            "ev_gol": int(r["hgoal"]),
            "dep_gol": int(r["vgoal"]),
            "ev_gol_iy": int(r["hgoal_half"]),
            "dep_gol_iy": int(r["vgoal_half"]),
            "ev_kirmizi": int(r["home_red_card"]),
            "dep_kirmizi": int(r["visitor_red_card"]),
            "seyircili": int(r["fans"]),
            "tarafsiz_saha": int(r["neutral"]),
        })
    # Önce tarih, sonra ham dosyadaki sıra.
    # Tutarsız ilk yarı skoru (ilk yarı golü maç sonu golünden fazla) ham veri hatasıdır:
    # ilk yarı golleri NULL yapılır, maç satırı korunur.
    for m in kept:
        if m["ev_gol_iy"] > m["ev_gol"] or m["dep_gol_iy"] > m["dep_gol"]:
            m["ev_gol_iy"] = m["dep_gol_iy"] = None
            m["_iy_null"] = True
    kept.sort(key=lambda m: (m["tarih"], m["_sira"]))
    for i, m in enumerate(kept, start=1):
        m["mac_id"] = i
    return kept


def build_teams(matches, teams_src):
    used = sorted({m[k] for m in matches for k in ("ev_sahibi", "deplasman")})
    missing = [t for t in used if t not in teams_src]
    if missing:
        sys.exit(f"takimlar_kaynak.csv içinde olmayan takımlar: {missing}")
    out = []
    for ad in used:
        s = teams_src[ad]
        out.append({
            "ad": ad,
            "sehir": s["sehir"] or None,
            "kurulus_yili": int(s["kurulus_yili"]) if s["kurulus_yili"] else None,
            "renkler": s["renkler"] or None,
            "renkler_en": s["renkler_en"] or None,
        })
    return out


# ---------------------------------------------------------------- yazma

def write_db(path, lang, matches, teams):
    if os.path.exists(path):
        os.remove(path)
    idx = 0 if lang == "tr" else 1
    mt, tt = ("maclar", "takimlar") if lang == "tr" else ("matches", "teams")
    team_key = TEAM_COLUMNS[0][idx]
    con = sqlite3.connect(path)
    cols_t = ",\n  ".join(f"{c[idx]} {c[2]}" for c in TEAM_COLUMNS)
    cols_m = []
    for c in MATCH_COLUMNS:
        decl = f"{c[idx]} {c[2]}"
        if c[0] in ("ev_sahibi", "deplasman"):
            decl += f" REFERENCES {tt}({team_key})"
        cols_m.append(decl)
    con.execute(f"CREATE TABLE {tt} (\n  {cols_t}\n)")
    con.execute(f"CREATE TABLE {mt} (\n  " + ",\n  ".join(cols_m) + "\n)")
    color_key = "renkler" if lang == "tr" else "renkler_en"
    con.executemany(f"INSERT INTO {tt} VALUES (?,?,?,?)",
                    [(t["ad"], t["sehir"], t["kurulus_yili"], t[color_key]) for t in teams])
    keys = [c[0] for c in MATCH_COLUMNS]
    con.executemany(f"INSERT INTO {mt} VALUES ({','.join('?' * len(keys))})",
                    [tuple(m[k] for k in keys) for m in matches])
    con.commit()
    con.execute("VACUUM")
    con.close()


def gz_size(path):
    with open(path, "rb") as f:
        return len(gzip.compress(f.read(), compresslevel=9, mtime=0))


# ---------------------------------------------------------------- doğrulama

class Checker:
    def __init__(self):
        self.lines, self.failed = [], 0

    def log(self, s=""):
        self.lines.append(s)
        print(s)

    def check(self, ok, msg):
        self.log(("  OK   " if ok else "  HATA ") + msg)
        if not ok:
            self.failed += 1


def validate(raw_rows, name_map, tr_path, en_path):
    c = Checker()
    tr = sqlite3.connect(tr_path)
    en = sqlite3.connect(en_path)
    q1 = lambda con, sql, *a: con.execute(sql, a).fetchone()[0]

    raw_kept = [r for r in raw_rows if int(r["Season"]) not in EXCLUDED_SEASONS]
    c.log("== Satır sayıları")
    n_m = q1(tr, "SELECT COUNT(*) FROM maclar")
    n_t = q1(tr, "SELECT COUNT(*) FROM takimlar")
    c.log(f"  ham satır: {len(raw_rows)}, çıkarılan (2020-21): {len(raw_rows) - len(raw_kept)}")
    c.log(f"  maclar: {n_m}, takimlar: {n_t}")
    c.check(n_m == len(raw_kept), "maclar satır sayısı = ham veri (2020-21 hariç)")
    c.check(n_m == q1(en, "SELECT COUNT(*) FROM matches"), "matches satır sayısı = maclar")
    c.check(n_t == q1(en, "SELECT COUNT(*) FROM teams"), "teams satır sayısı = takimlar")
    c.check(q1(tr, "SELECT MIN(mac_id)=1 AND MAX(mac_id)=COUNT(*) FROM maclar") == 1,
            "mac_id 1..N kesintisiz")

    c.log("\n== Sezonlar")
    lo, hi = tr.execute("SELECT MIN(sezon), MAX(sezon) FROM maclar").fetchone()
    c.log(f"  aralık: {lo} .. {hi}")
    c.check((lo, hi) == ("1958-59", "2019-20"), "sezon aralığı 1958-59 .. 2019-20")
    raw_season = Counter(season_label(int(r["Season"])) for r in raw_kept)
    db_season = dict(tr.execute("SELECT sezon, COUNT(*) FROM maclar GROUP BY sezon"))
    c.check(raw_season == db_season, f"her sezonun maç sayısı ham veriyle aynı ({len(db_season)} sezon)")
    c.log("  sezon başına maç sayısı:")
    items = sorted(db_season.items())
    for i in range(0, len(items), 6):
        c.log("    " + "  ".join(f"{s}:{n:>3}" for s, n in items[i:i + 6]))
    c.check(q1(tr, "SELECT COUNT(*) FROM maclar WHERE tarih NOT GLOB '[12][0-9][0-9][0-9]-[01][0-9]-[0-3][0-9]'") == 0,
            "tüm tarihler YYYY-AA-GG")
    c.check(q1(tr, "SELECT COUNT(*) FROM maclar WHERE date(tarih) IS NULL OR date(tarih) != tarih") == 0,
            "tüm tarihler geçerli takvim günü")
    c.check(q1(tr, """SELECT COUNT(*) FROM maclar
                     WHERE CAST(substr(tarih,1,4) AS INT) NOT IN
                           (CAST(substr(sezon,1,4) AS INT), CAST(substr(sezon,1,4) AS INT)+1)""") == 0,
            "her maçın tarihi kendi sezonunun iki takvim yılından birinde")
    c.check(q1(tr, """SELECT COUNT(*) FROM maclar a JOIN maclar b ON b.mac_id = a.mac_id + 1
                     WHERE b.tarih < a.tarih""") == 0, "mac_id sırası tarih sırasıyla uyumlu")

    c.log("\n== Takımlar ve JOIN")
    for col in ("ev_sahibi", "deplasman"):
        n = q1(tr, f"SELECT COUNT(*) FROM maclar m LEFT JOIN takimlar t ON m.{col} = t.ad WHERE t.ad IS NULL")
        c.check(n == 0, f"maclar.{col} -> takimlar.ad: eşleşmeyen {n}")
    for col in ("home_team", "away_team"):
        n = q1(en, f"SELECT COUNT(*) FROM matches m LEFT JOIN teams t ON m.{col} = t.name WHERE t.name IS NULL")
        c.check(n == 0, f"matches.{col} -> teams.name: eşleşmeyen {n}")
    n = q1(tr, """SELECT COUNT(*) FROM takimlar t WHERE NOT EXISTS
                 (SELECT 1 FROM maclar m WHERE m.ev_sahibi = t.ad OR m.deplasman = t.ad)""")
    c.check(n == 0, "takimlar'daki her takımın en az bir maçı var")
    c.check(q1(tr, "SELECT COUNT(*) FROM maclar WHERE ev_sahibi = deplasman") == 0, "takım kendisiyle oynamıyor")
    c.check(list(tr.execute("SELECT ad FROM takimlar ORDER BY ad")) ==
            list(en.execute("SELECT name FROM teams ORDER BY name")), "takım adları iki veri tabanında aynı")
    for col, label in (("sehir", "şehri"), ("kurulus_yili", "kuruluş yılı"), ("renkler", "rengi")):
        empty = [r[0] for r in tr.execute(f"SELECT ad FROM takimlar WHERE {col} IS NULL ORDER BY ad")]
        c.log(f"  {label} boş olan takım: {len(empty)}" + (f" -> {', '.join(empty)}" if empty else ""))
    late = list(tr.execute("""SELECT t.ad, t.kurulus_yili, MIN(CAST(substr(m.sezon,1,4) AS INT))
                              FROM takimlar t JOIN maclar m ON m.ev_sahibi = t.ad OR m.deplasman = t.ad
                              WHERE t.kurulus_yili IS NOT NULL GROUP BY t.ad
                              HAVING t.kurulus_yili > MIN(CAST(substr(m.sezon,1,4) AS INT))"""))
    c.check(not late, "hiçbir takımın kuruluş yılı ilk sezonundan sonra değil" + (f": {late}" if late else ""))

    c.log("\n== Değer aralıkları")
    for col in ("seyircili", "tarafsiz_saha"):
        c.check(q1(tr, f"SELECT COUNT(*) FROM maclar WHERE {col} NOT IN (0,1)") == 0, f"{col} yalnızca 0/1")
    c.check(q1(tr, """SELECT COUNT(*) FROM maclar WHERE MIN(ev_gol,dep_gol,ev_gol_iy,dep_gol_iy,
                     ev_kirmizi,dep_kirmizi) < 0""") == 0, "negatif sayı yok")
    c.check(q1(tr, "SELECT COUNT(*) FROM maclar WHERE ev_gol_iy > ev_gol OR dep_gol_iy > dep_gol") == 0,
            "ilk yarı golü maç sonu golünden fazla olan maç kalmadı")
    nulls = list(tr.execute("SELECT mac_id, tarih, ev_sahibi, ev_gol, dep_gol, deplasman FROM maclar WHERE ev_gol_iy IS NULL OR dep_gol_iy IS NULL"))
    c.check(all(q1(tr, "SELECT (ev_gol_iy IS NULL) = (dep_gol_iy IS NULL) FROM maclar WHERE mac_id=?", r[0]) for r in nulls),
            "ilk yarı golleri çift olarak NULL")
    c.log(f"  ilk yarı golleri NULL yapılan maç (ham veri tutarsız): {len(nulls)}")
    for r in nulls:
        c.log(f"    #{r[0]} {r[1]} {r[2]} {r[3]}-{r[4]} {r[5]}")

    c.log("\n== Ham veriyle rastgele karşılaştırma (tohum 43841, 12 maç)")
    raw_by_key = {}
    for r in raw_kept:
        raw_by_key[(normalize_date(r["Date"]), name_map[r["home"]], name_map[r["visitor"]])] = r
    rnd = random.Random(43841)
    ids = rnd.sample(range(1, n_m + 1), 12)
    pairs = [("ev_gol", "hgoal"), ("dep_gol", "vgoal"), ("ev_gol_iy", "hgoal_half"),
             ("dep_gol_iy", "vgoal_half"), ("ev_kirmizi", "home_red_card"),
             ("dep_kirmizi", "visitor_red_card"), ("seyircili", "fans"),
             ("tarafsiz_saha", "neutral"), ("hafta", "Week")]
    tr.row_factory = sqlite3.Row
    en.row_factory = sqlite3.Row
    for mid in sorted(ids):
        m = tr.execute("SELECT * FROM maclar WHERE mac_id = ?", (mid,)).fetchone()
        e = en.execute("SELECT * FROM matches WHERE match_id = ?", (mid,)).fetchone()
        r = raw_by_key.get((m["tarih"], m["ev_sahibi"], m["deplasman"]))
        ok = (r is not None
              and all(m[a] == int(r[b]) for a, b in pairs)
              and m["sezon"] == season_label(int(r["Season"]))
              and tuple(e) == tuple(m))
        raw_txt = (f"ham: {r['Date']} {r['home']} {r['FT']} {r['visitor']} (İY {r['HT']})" if r else "ham: YOK")
        c.check(ok, f"#{mid:<5} {m['tarih']} {m['ev_sahibi']} {m['ev_gol']}-{m['dep_gol']} {m['deplasman']}"
                    f" (İY {m['ev_gol_iy']}-{m['dep_gol_iy']}) | {raw_txt}")

    c.log("\n== İki veri tabanının içeriği aynı mı")
    tr.row_factory = en.row_factory = None
    same_m = list(tr.execute("SELECT * FROM maclar ORDER BY mac_id")) == \
        list(en.execute("SELECT * FROM matches ORDER BY match_id"))
    c.check(same_m, "maclar = matches (satır satır)")
    same_t = list(tr.execute("SELECT ad, sehir, kurulus_yili FROM takimlar ORDER BY ad")) == \
        list(en.execute("SELECT name, city, founded FROM teams ORDER BY name"))
    c.check(same_t, "takimlar = teams (renkler hariç)")
    tr.close()
    en.close()
    return c


# ---------------------------------------------------------------- ana akış

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--yeniden-indir", action="store_true", help="ham ARFF'i yeniden indir")
    args = ap.parse_args()

    download(force=args.yeniden_indir)
    digest = sha256(RAW_PATH)
    if ARFF_SHA256 != "TBD" and digest != ARFF_SHA256:
        print(f"UYARI: ham dosyanın SHA-256 özeti beklenenden farklı ({digest}). "
              "Kaynak değişmiş olabilir; doğrulama sonuçlarını dikkatle okuyun.")

    raw_rows = read_arff()
    name_map = load_name_map()
    matches = build_matches(raw_rows, name_map)
    teams = build_teams(matches, load_teams())

    os.makedirs(BUILD_DIR, exist_ok=True)
    tr_path = os.path.join(BUILD_DIR, "superlig_tr.db")
    en_path = os.path.join(BUILD_DIR, "superlig_en.db")
    write_db(tr_path, "tr", matches, teams)
    write_db(en_path, "en", matches, teams)

    c = validate(raw_rows, name_map, tr_path, en_path)
    c.log("\n== Dosya boyutları")
    c.log(f"  ham ARFF: {os.path.getsize(RAW_PATH):,} bayt, SHA-256 {digest}")
    for p in (tr_path, en_path):
        c.log(f"  {os.path.basename(p)}: {os.path.getsize(p):,} bayt, gzip -9: {gz_size(p):,} bayt")
    c.log(f"\nSonuç: {'GEÇTİ' if c.failed == 0 else f'{c.failed} HATA'}")
    with open(os.path.join(BUILD_DIR, "dogrulama.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(c.lines) + "\n")
    sys.exit(1 if c.failed else 0)


if __name__ == "__main__":
    main()
