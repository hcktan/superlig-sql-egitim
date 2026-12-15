---
number: 6
title: Koşullu değerler
description: CASE WHEN ile her satır için bir etiket üret; maç sonucunu G, B, M olarak yaz.
learned: ["CASE", "WHEN", "THEN", "ELSE", "END"]
example:
  caption: Her maçı kimin kazandığını yazan sorgu. Yeni sütun tabloda yok; CASE onu her satır için üretiyor.
  sql: |
    SELECT tarih, ev_sahibi, deplasman, ev_gol, dep_gol,
           CASE
             WHEN ev_gol > dep_gol THEN 'Ev sahibi'
             WHEN ev_gol < dep_gol THEN 'Deplasman'
             ELSE 'Berabere'
           END AS kazanan
    FROM maclar;
exercises:
  - id: "6-1"
    task: "Fenerbahçe'nin **ev maçlarını** getir ve her maç için Fenerbahçe'nin sonucunu yaz: galibiyetse `'G'`, beraberlikse `'B'`, mağlubiyetse `'M'`. Sütunlar: `tarih`, `deplasman`, `ev_gol`, `dep_gol` ve sonuç (adı `sonuc`)."
    hint: "Fenerbahçe ev sahibi, yani `ev_gol > dep_gol` ise `'G'`. `CASE WHEN ev_gol > dep_gol THEN 'G' WHEN ev_gol = dep_gol THEN 'B' ELSE 'M' END AS sonuc`. Satırları `WHERE ev_sahibi = 'Fenerbahçe'` ile seç."
    solution: "SELECT tarih, deplasman, ev_gol, dep_gol, CASE WHEN ev_gol > dep_gol THEN 'G' WHEN ev_gol = dep_gol THEN 'B' ELSE 'M' END AS sonuc FROM maclar WHERE ev_sahibi = 'Fenerbahçe';"
    ordered: false
  - id: "6-2"
    task: "Fenerbahçe'nin **deplasman maçlarını** getir ve Fenerbahçe'nin sonucunu `'G'`, `'B'` ya da `'M'` olarak yaz. Sütunlar: `tarih`, `ev_sahibi`, `ev_gol`, `dep_gol` ve `sonuc`."
    hint: "Bu kez Fenerbahçe deplasman takımı: Fenerbahçe'nin kazanması için `dep_gol > ev_gol` olmalı. Koşul: `WHERE deplasman = 'Fenerbahçe'`."
    solution: "SELECT tarih, ev_sahibi, ev_gol, dep_gol, CASE WHEN dep_gol > ev_gol THEN 'G' WHEN dep_gol = ev_gol THEN 'B' ELSE 'M' END AS sonuc FROM maclar WHERE deplasman = 'Fenerbahçe';"
    ordered: false
  - id: "6-3"
    task: "**2019-20** sezonundaki maçları getir ve `seyircili` sütununu okunaklı yaz: 1 ise `'Seyircili'`, 0 ise `'Seyircisiz'`. Sütunlar: `tarih`, `ev_sahibi`, `deplasman` ve bu etiket (adı `seyirci`)."
    hint: "`CASE WHEN seyircili = 1 THEN 'Seyircili' ELSE 'Seyircisiz' END AS seyirci`. Sezon koşulunu `WHERE` ile ekle."
    solution: "SELECT tarih, ev_sahibi, deplasman, CASE WHEN seyircili = 1 THEN 'Seyircili' ELSE 'Seyircisiz' END AS seyirci FROM maclar WHERE sezon = '2019-20';"
    ordered: false
  - id: "6-4"
    task: "Her takımın **adını** ve kuruluş dönemini getir: kuruluş yılı 1923'ten önceyse `'1923 öncesi'`, 1923 ya da sonrasıysa `'1923 ve sonrası'`, kuruluş yılı boşsa `'Bilinmiyor'`. Dönem sütununa `donem` adını ver."
    hint: "Boş (NULL) değer ne `< 1923` ne de `>= 1923` koşuluna uyar. İki `WHEN` yaz, boş olanlar `ELSE`'e düşsün: `... WHEN kurulus_yili >= 1923 THEN '1923 ve sonrası' ELSE 'Bilinmiyor' END`."
    solution: "SELECT ad, CASE WHEN kurulus_yili < 1923 THEN '1923 öncesi' WHEN kurulus_yili >= 1923 THEN '1923 ve sonrası' ELSE 'Bilinmiyor' END AS donem FROM takimlar;"
    ordered: false
  - id: "6-5"
    task: "Fenerbahçe'nin **bütün maçlarını** (ev ve deplasman) tek sorguda getir ve her maç için Fenerbahçe'nin sonucunu `'G'`, `'B'` ya da `'M'` olarak yaz. Sütunlar: `tarih`, `ev_sahibi`, `deplasman`, `ev_gol`, `dep_gol` ve `sonuc`."
    hint: "Satırlar: `WHERE ev_sahibi = 'Fenerbahçe' OR deplasman = 'Fenerbahçe'`. Galibiyet iki durumda olur: `WHEN (ev_sahibi = 'Fenerbahçe' AND ev_gol > dep_gol) OR (deplasman = 'Fenerbahçe' AND dep_gol > ev_gol) THEN 'G'`. Beraberlik takımdan bağımsız: `WHEN ev_gol = dep_gol THEN 'B'`. Geriye kalan `ELSE 'M'`."
    solution: "SELECT tarih, ev_sahibi, deplasman, ev_gol, dep_gol, CASE WHEN (ev_sahibi = 'Fenerbahçe' AND ev_gol > dep_gol) OR (deplasman = 'Fenerbahçe' AND dep_gol > ev_gol) THEN 'G' WHEN ev_gol = dep_gol THEN 'B' ELSE 'M' END AS sonuc FROM maclar WHERE ev_sahibi = 'Fenerbahçe' OR deplasman = 'Fenerbahçe';"
    ordered: false
---

Bir maçın sonucu ev sahibi için galibiyet mi, beraberlik mi, mağlubiyet mi? Bunu iki gol sütununa
bakarak sen hemen söylersin. Veri tabanına da söyletebilirsin: "ev sahibi daha çok gol attıysa
G yaz, eşitse B, değilse M" gibi bir kuralla.

## CASE WHEN

`CASE`, her satır için koşullara bakıp bir değer üretir. Kalıbı şöyle:

```sql
CASE
  WHEN koşul1 THEN değer1
  WHEN koşul2 THEN değer2
  ELSE değer3
END
```

- Veri tabanı koşulları **yukarıdan aşağı** sırayla dener. İlk doğru olan koşulun değerini alır,
  gerisine bakmaz.
- Hiçbir koşul doğru değilse `ELSE` değerini alır. `ELSE` yazmazsan sonuç boş (NULL) olur.
- `CASE` her zaman `END` ile biter.
- Koşullar `WHERE`'de öğrendiklerinin aynısıdır: `=`, `>`, `AND`, `OR`, `IN`, `LIKE`...
- `THEN` ile `ELSE` arasındaki değerler metin olabilir (`'G'`), sayı da (`3`). Metinleri yine tek
  tırnak içine yazarsın.

`CASE ... END` bütünüyle tek bir sütun gibi davranır. Bu yüzden onu `SELECT` satırına yazar ve
`AS` ile bir ad verirsin:

```sql
SELECT ev_sahibi, deplasman, ev_gol, dep_gol,
       CASE
         WHEN ev_gol > dep_gol THEN 'G'
         WHEN ev_gol = dep_gol THEN 'B'
         ELSE 'M'
       END AS ev_sonucu
FROM maclar;
```

Üçüncü durum için ayrıca `WHEN ev_gol < dep_gol` yazmana gerek yok: ilk iki koşul tutmadıysa
geriye yalnızca mağlubiyet kalır, `ELSE` onu yakalar.

## Kimin gözünden?

Sonuç, hangi takımın gözünden baktığına bağlıdır. Ev sahibi için galibiyet olan maç, deplasman
takımı için mağlubiyettir. Fenerbahçe'nin sonuçlarını yazarken Fenerbahçe'nin ev sahibi mi
deplasman mı olduğuna göre koşulları çevirmen gerekir. Bunu iki ayrı sorguyla yapabilirsin; ya da
koşullara takımın adını da ekleyip tek sorguyla: `WHEN ev_sahibi = 'Fenerbahçe' AND ev_gol > dep_gol THEN 'G'`.

## Boş değerler ve ELSE

`kurulus_yili` gibi bazı sütunlar bazı satırlarda boş. Boş değer `kurulus_yili < 1923` koşuluna
da `kurulus_yili >= 1923` koşuluna da uymaz. Bu satırları `ELSE` ile yakalayıp
"Bilinmiyor" gibi bir etiket verebilirsin.

## Biliyor muydun?

Veri setindeki 17.898 maçın 8.733'ünü ev sahibi kazanmış: neredeyse yarısını. 5.051
maç berabere bitmiş, deplasman takımı ise 4.114 maç kazanmış. Ev sahibi gerçekten avantajlı mı?
Bu sayıları kendin hesaplamayı iki ders sonra, `GROUP BY` ile öğreneceksin. Şimdilik örnek
sorgudaki `kazanan` sütununa göz at.
