---
number: 9
title: Grupları filtrelemek
description: HAVING ile gruplanmış sonuçları süz; WHERE ile HAVING arasındaki farkı öğren.
learned: ["HAVING"]
example:
  caption: İç sahada 800'den fazla maç oynamış takımlar. HAVING, gruplar oluştuktan sonra çalışır.
  sql: |
    SELECT ev_sahibi, COUNT(*) AS ic_saha_maci
    FROM maclar
    GROUP BY ev_sahibi
    HAVING COUNT(*) > 800
    ORDER BY ic_saha_maci DESC;
exercises:
  - id: "9-1"
    task: "**En az 50 farklı sezonda** ev sahibi olarak maç oynamış takımları ve oynadıkları sezon sayısını getir."
    hint: "Ders 7'deki `COUNT(DISTINCT sezon)` her takımın kaç farklı sezonda oynadığını sayar. `HAVING COUNT(DISTINCT sezon) >= 50`."
    solution: |
      SELECT ev_sahibi, COUNT(DISTINCT sezon)
      FROM maclar
      GROUP BY ev_sahibi
      HAVING COUNT(DISTINCT sezon) >= 50;
    ordered: false
  - id: "9-2"
    task: "Toplamda **1000 ya da daha fazla gol** atılan sezonları ve gol sayılarını getir."
    hint: "`GROUP BY sezon`, sonra `HAVING SUM(ev_gol + dep_gol) >= 1000`."
    solution: |
      SELECT sezon, SUM(ev_gol + dep_gol)
      FROM maclar
      GROUP BY sezon
      HAVING SUM(ev_gol + dep_gol) >= 1000;
    ordered: false
  - id: "9-3"
    task: "**10 ya da daha fazla seyircisiz maç** (`seyircili = 0`) oynanan sezonları ve seyircisiz maç sayılarını getir."
    hint: "Bu soruda ikisi birden lazım: `WHERE seyircili = 0` satırları süzer, `HAVING COUNT(*) >= 10` grupları."
    solution: |
      SELECT sezon, COUNT(*)
      FROM maclar
      WHERE seyircili = 0
      GROUP BY sezon
      HAVING COUNT(*) >= 10;
    ordered: false
  - id: "9-4"
    task: "İç sahada **en az 100 maç** oynamış ve iç sahada maç başına **ortalama 1,8 ya da daha fazla gol** atmış takımları getir: takım adı ve `ROUND(..., 2)` ile yuvarlanmış ortalama, ortalaması en yüksekten başlayarak."
    hint: "`HAVING` içinde iki koşulu `AND` ile bağlayabilirsin: `HAVING COUNT(*) >= 100 AND AVG(ev_gol) >= 1.8`."
    solution: |
      SELECT ev_sahibi, ROUND(AVG(ev_gol), 2) AS ortalama
      FROM maclar
      GROUP BY ev_sahibi
      HAVING COUNT(*) >= 100 AND AVG(ev_gol) >= 1.8
      ORDER BY ortalama DESC;
    ordered: true
---

Ligde en az 50 sezon geçirmiş kaç takım var? Ders 8'de her takım için sezon
sayısını bulmayı öğrendin. Şimdi bu listeyi süzmek istiyorsun: yalnızca sezon sayısı
en az 50 olanlar. İlk akla gelen `WHERE`, ama işe yaramaz.

## WHERE neden olmuyor?

`WHERE` satırlara bakar ve **gruplamadan önce** çalışır. O anda henüz "takımın sezon
sayısı" diye bir şey yoktur; bu sayı ancak gruplar oluştuktan sonra hesaplanır. Bu
yüzden `WHERE COUNT(*) > 800` yazarsan SQLite hata verir.

## HAVING

`HAVING` (sahip olmak) **gruplara** bakar ve `GROUP BY`'dan **sonra** çalışır:

```sql
SELECT ev_sahibi, COUNT(*)
FROM maclar
GROUP BY ev_sahibi
HAVING COUNT(*) > 800;
```

Önce her takım için iç saha maçları sayılır, sonra 800'ü geçmeyen gruplar atılır.

## İkisi birlikte

Bir sorguda hem `WHERE` hem `HAVING` olabilir. Sıra her zaman şudur:

```sql
SELECT ...
FROM ...
WHERE ...      -- 1. satırları süz
GROUP BY ...   -- 2. grupla
HAVING ...     -- 3. grupları süz
ORDER BY ...   -- 4. sırala
LIMIT ...;
```

"10'dan fazla seyircisiz maç oynanan sezonlar" sorusunu düşün. "Seyircisiz" bir maçın
özelliğidir, satır düzeyinde bilinir: `WHERE seyircili = 0`. "10'dan fazla" ise bir
sezonun özelliğidir, sayım bitince bilinir: `HAVING COUNT(*) >= 10`.

Basit bir kural: koşul **tek bir maç** hakkındaysa `WHERE`, **bir grubun özeti**
hakkındaysa `HAVING`.

> `HAVING` içinde, `SELECT`'te yazmadığın bir toplama fonksiyonunu da kullanabilirsin.
> Alıştırma 9-4'te `COUNT(*)` sonuçta görünmüyor ama süzgeçte çalışıyor.

## Takma ad HAVING'de

`SELECT` satırında bir hesaba takma ad verdiysen (`COUNT(*) AS ic_saha_maci`), SQLite
`HAVING ic_saha_maci > 800` yazmana da izin verir. Bu kısa yol her veri tabanında
çalışmaz; başka bir sistemde hata alırsan fonksiyonu `HAVING` içinde yeniden yaz.
Bu derste ikisini de doğru kabul ediyoruz, çünkü cevap kontrolü sorgunun metnine değil,
sonucuna bakar.

## Biliyor muydun?

Verideki 62 sezonun hepsinde ligde olan üç takım var: Beşiktaş, Fenerbahçe ve
Galatasaray. Onları 51 sezonla MKE Ankaragücü ve 50 sezonla Bursaspor izliyor.
