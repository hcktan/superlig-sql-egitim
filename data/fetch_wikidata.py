#!/usr/bin/env python3
"""takimlar_kaynak.csv içindeki takım bilgilerini Wikidata'dan (CC0) doldurur.

Elle yönetilen sütunlar: ad, wikidata_qid, eslesme_notu  (bu betik bunlara dokunmaz)
Betiğin yazdığı sütunlar:
    sehir             kulübün bulunduğu il (P159 merkez, yoksa P131 konum; il düzeyine çıkılır)
    kurulus_yili      P571 kuruluş tarihinin yılı
    renkler           P6364 resmî renkler, Türkçe (Sarı-Lacivert)
    renkler_en        aynı renkler, İngilizce (Yellow-Navy Blue)
    wd_konum, wd_kurulus, wd_renkler   Wikidata'daki ham değerler (kontrol için)
    kontrol           bir değer boş bırakıldıysa nedeni
    cekim_tarihi      Wikidata'dan çekildiği gün

Şüpheli değerler boş bırakılır ve nedeni `kontrol` sütununa yazılır:
  - birden çok farklı kuruluş yılı
  - kuruluş yılı, takımın veride göründüğü ilk sezondan sonra
  - birden çok il / il bulunamadı
  - çeviri tablosunda olmayan renk

Kullanım:  python3 data/fetch_wikidata.py     (ağ gerekir; build.py bunu çağırmaz)
"""
import csv
import datetime
import json
import os
import sys
import time
import urllib.parse
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build  # noqa: E402  (aynı klasördeki build.py)

UA = "superlig-sql-ders-verisi/1.0 (egitim amacli veri hazirligi)"
API = "https://www.wikidata.org/w/api.php"
SPARQL = "https://query.wikidata.org/sparql"
PROVINCE_OF_TURKEY = "Q48336"

MANUAL = ["ad", "wikidata_qid", "eslesme_notu"]
AUTO = ["sehir", "kurulus_yili", "renkler", "renkler_en",
        "wd_konum", "wd_kurulus", "wd_renkler", "kontrol", "cekim_tarihi"]

# Wikidata renk öğesinin İngilizce etiketi -> (Türkçe, İngilizce yazım)
COLORS = {
    "yellow": ("Sarı", "Yellow"),
    "navy blue": ("Lacivert", "Navy Blue"),
    "red": ("Kırmızı", "Red"),
    "white": ("Beyaz", "White"),
    "black": ("Siyah", "Black"),
    "green": ("Yeşil", "Green"),
    "dark green": ("Koyu Yeşil", "Dark Green"),
    "orange": ("Turuncu", "Orange"),
    "blue": ("Mavi", "Blue"),
    "light blue": ("Açık Mavi", "Light Blue"),
    "sky blue": ("Açık Mavi", "Sky Blue"),
    "maroon": ("Bordo", "Maroon"),
    "burgundy": ("Bordo", "Burgundy"),
    "claret": ("Bordo", "Claret"),
    "purple": ("Mor", "Purple"),
    "grey": ("Gri", "Grey"),
    "gray": ("Gri", "Grey"),
}


# Kimlik eşleşmesi şüpheli olduğu için Wikidata değerleri kullanılmayan takımlar (neden yazılır).
SUSPECT = {
    "Turanspor": "kimlik eşleşmesi şüpheli: Wikidata'da yalnızca Şekerspor A.Ş. öğesinin takma adı; değerler boş bırakıldı",
}


def http_json(url, params, data=None):
    q = urllib.parse.urlencode(params)
    req = urllib.request.Request(f"{url}?{q}", data=data, headers={
        "User-Agent": UA, "Accept": "application/sparql-results+json, application/json"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.load(r)
        except Exception as e:  # ağ hatasında birkaç kez yeniden dene
            if attempt == 3:
                raise
            print(f"  yeniden deneniyor ({e})")
            time.sleep(65 if "429" in str(e) else 2 * (attempt + 1))


def get_entities(ids):
    out = {}
    ids = list(ids)
    for i in range(0, len(ids), 50):
        d = http_json(API, {"action": "wbgetentities", "ids": "|".join(ids[i:i + 50]),
                            "props": "claims|labels", "languages": "tr|en", "format": "json"})
        out.update(d["entities"])
    return out


def label(ent, lang):
    return ent.get("labels", {}).get(lang, {}).get("value", "")


def statements(ent, prop):
    """Bir özelliğin geçerli ifadeleri, Wikidata'daki sırasıyla. 'preferred' varsa yalnızca onlar."""
    cl = [c for c in ent.get("claims", {}).get(prop, [])
          if c.get("rank") != "deprecated" and c["mainsnak"].get("snaktype") == "value"]
    pref = [c for c in cl if c.get("rank") == "preferred"]
    return pref or cl


def provinces(loc_ids):
    """Konum öğesi -> içinde bulunduğu Türkiye ilinin Türkçe adları."""
    if not loc_ids:
        return {}
    values = " ".join(f"wd:{q}" for q in loc_ids)
    query = f"""SELECT ?loc ?pl WHERE {{
      VALUES ?loc {{ {values} }}
      ?loc wdt:P131* ?p . ?p wdt:P31 wd:{PROVINCE_OF_TURKEY} .
      ?p rdfs:label ?pl FILTER(LANG(?pl) = "tr")
    }}"""
    d = http_json(SPARQL, {"query": query, "format": "json"})
    out = {}
    for b in d["results"]["bindings"]:
        q = b["loc"]["value"].rsplit("/", 1)[1]
        name = b["pl"]["value"]
        if name.endswith(" ili"):
            name = name[:-4]
        out.setdefault(q, set()).add(name)
    return out


def first_seasons():
    """Türkçe takım adı -> veride göründüğü ilk sezonun başlangıç yılı (2020-21 dahil ham veri)."""
    name_map = build.load_name_map()
    first = {}
    for r in build.read_arff():
        y = int(r["Season"])
        for k in ("home", "visitor"):
            t = name_map[r[k]]
            first[t] = min(first.get(t, y), y)
    return first


def main():
    build.download()
    with open(build.TEAMS_PATH, encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))
    first = first_seasons()
    today = datetime.date.today().isoformat()
    qids = [r["wikidata_qid"] for r in rows if r["wikidata_qid"]]
    print(f"{len(qids)} öğe çekiliyor…")
    ents = get_entities(qids)

    # Konum ve renk öğelerinin etiketleri
    loc_of, color_ids = {}, set()
    for q in qids:
        e = ents[q]
        locs = statements(e, "P159") or statements(e, "P131")
        loc_of[q] = [c["mainsnak"]["datavalue"]["value"]["id"] for c in locs]
        color_ids.update(c["mainsnak"]["datavalue"]["value"]["id"] for c in statements(e, "P6364"))
    all_locs = sorted({x for v in loc_of.values() for x in v})
    aux = get_entities(sorted(set(all_locs) | color_ids))
    prov = provinces(all_locs)

    for r in rows:
        for k in AUTO:
            r[k] = ""
        r["cekim_tarihi"] = today
        notes = []
        q = r["wikidata_qid"]
        if not q:
            r["kontrol"] = "Wikidata öğesi yok; tüm alanlar boş"
            continue
        e = ents[q]

        # şehir (il)
        locs = loc_of[q]
        r["wd_konum"] = "; ".join(f"{label(aux[x], 'tr') or label(aux[x], 'en')} ({x})" for x in locs)
        found = set().union(*(prov.get(x, set()) for x in locs)) if locs else set()
        if len(found) == 1:
            r["sehir"] = found.pop()
        elif not locs:
            notes.append("Wikidata'da konum (P159/P131) yok")
        elif not found:
            notes.append("konumdan il bulunamadı")
        else:
            notes.append(f"birden çok il: {', '.join(sorted(found))}")

        # kuruluş yılı
        years = []
        for c in statements(e, "P571"):
            v = c["mainsnak"]["datavalue"]["value"]
            if v.get("precision", 0) >= 9:
                years.append(int(v["time"][1:5]))
        r["wd_kurulus"] = "; ".join(str(y) for y in years)
        if not years:
            notes.append("Wikidata'da kuruluş tarihi (P571) yok")
        elif len(set(years)) > 1:
            notes.append(f"birden çok kuruluş yılı: {r['wd_kurulus']}")
        elif years[0] > first[r["ad"]]:
            notes.append(f"kuruluş yılı {years[0]}, ama takım veride {build.season_label(first[r['ad']])} "
                         "sezonunda oynuyor")
        else:
            r["kurulus_yili"] = str(years[0])

        # renkler
        cols = [c["mainsnak"]["datavalue"]["value"]["id"] for c in statements(e, "P6364")]
        names = [label(aux[c], "en") for c in cols]
        r["wd_renkler"] = "; ".join(f"{n} ({c})" for n, c in zip(names, cols))
        if not cols:
            notes.append("Wikidata'da renk (P6364) yok")
        elif all(n.lower() in COLORS for n in names):
            r["renkler"] = "-".join(COLORS[n.lower()][0] for n in names)
            r["renkler_en"] = "-".join(COLORS[n.lower()][1] for n in names)
        else:
            notes.append(f"çeviri tablosunda olmayan renk: {', '.join(n for n in names if n.lower() not in COLORS)}")
        if r["ad"] in SUSPECT:
            r["sehir"] = r["kurulus_yili"] = r["renkler"] = r["renkler_en"] = ""
            notes.insert(0, SUSPECT[r["ad"]])
        r["kontrol"] = "; ".join(notes)

    with open(build.TEAMS_PATH, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=MANUAL + AUTO, lineterminator="\n")
        w.writeheader()
        for r in rows:
            w.writerow({k: r.get(k, "") for k in MANUAL + AUTO})
    filled = {k: sum(1 for r in rows if r[k]) for k in ("sehir", "kurulus_yili", "renkler")}
    print(f"Yazıldı: {build.TEAMS_PATH}  ({len(rows)} takım, dolu alanlar: {filled})")


if __name__ == "__main__":
    main()
