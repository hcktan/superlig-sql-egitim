---
number: 8
title: Gruplamak
description: GROUP BY ile satırları gruplara ayır, her grup için ayrı bir özet çıkar.
learned: ["GROUP BY"]
example:
  caption: Her sezon için bir satır. COUNT(*) artık tüm tabloyu değil, her sezonun maçlarını ayrı ayrı sayıyor.
  sql: |
    SELECT sezon, COUNT(*) AS mac_sayisi
    FROM maclar
    GROUP BY sezon
    ORDER BY sezon;
exercises:
  - id: "8-1"
    task: "Her **sezon** için o sezon atılan **toplam golü** getir: önce `sezon`, sonra toplam gol."
    hint: "`SUM(ev_gol + dep_gol)` ve `GROUP BY sezon`."
    solution: "SELECT sezon, SUM(ev_gol + dep_gol) FROM maclar GROUP BY sezon;"
    ordered: false
  - id: "8-2"
    task: "İç sahada **en çok maç oynayan 5 takımı** ve maç sayılarını getir. Maç sayısı eşitse takımları ada göre sırala."
    hint: "`GROUP BY ev_sahibi`, sonra `ORDER BY COUNT(*) DESC, ev_sahibi` ve `LIMIT 5`."
    solution: |
      SELECT ev_sahibi, COUNT(*) AS mac_sayisi
      FROM maclar
      GROUP BY ev_sahibi
      ORDER BY mac_sayisi DESC, ev_sahibi
      LIMIT 5;
    ordered: true
  - id: "8-3"
    task: "Maç başına gol ortalaması **en yüksek 3 sezonu** getir: `sezon` ve iki basamağa yuvarlanmış ortalama (`ROUND(..., 2)`), en yüksekten başlayarak."
    hint: "`ROUND(AVG(ev_gol + dep_gol), 2)` ile ortalamayı hesapla, buna bir takma ad ver ve ona göre azalan sırala."
    solution: |
      SELECT sezon, ROUND(AVG(ev_gol + dep_gol), 2) AS ortalama
      FROM maclar
      GROUP BY sezon
      ORDER BY ortalama DESC
      LIMIT 3;
    ordered: true
  - id: "8-4"
    task: "**Fenerbahçe**'nin deplasman maçlarını sonuca göre grupla. Sonuç sütununda galibiyet için `'G'`, beraberlik için `'B'`, mağlubiyet için `'M'` yaz; yanına her sonucun kaç kez görüldüğünü ekle."
    hint: "Deplasmanda Fenerbahçe'nin golü `dep_gol`. `CASE WHEN dep_gol > ev_gol THEN 'G' WHEN dep_gol = ev_gol THEN 'B' ELSE 'M' END AS sonuc` yaz, sonra `GROUP BY sonuc`."
    solution: |
      SELECT CASE WHEN dep_gol > ev_gol THEN 'G'
                  WHEN dep_gol = ev_gol THEN 'B'
                  ELSE 'M' END AS sonuc,
             COUNT(*)
      FROM maclar
      WHERE deplasman = 'Fenerbahçe'
      GROUP BY sonuc;
    ordered: false
  - id: "8-5"
    task: "**Seyircisiz** oynanan maçları (`seyircili = 0`) sezonlara göre say. `sezon` ve maç sayısını, sezon sırasıyla getir."
    hint: "Önce `WHERE seyircili = 0`, sonra `GROUP BY sezon`, en sonda `ORDER BY sezon`."
    solution: |
      SELECT sezon, COUNT(*)
      FROM maclar
      WHERE seyircili = 0
      GROUP BY sezon
      ORDER BY sezon;
    ordered: true
---

Hangi sezonda en çok gol atıldı? Ders 7'de `SUM` ile tüm maçların golünü topladın,
ama bu soru için **her sezona ayrı bir toplam** lazım. 62 kez `WHERE sezon = ...`
yazmak yerine SQL'e "sezonlara ayır, sonra her birini topla" diyebilirsin.

## GROUP BY

`GROUP BY` (gruplamak) satırları, belirttiğin sütunda **aynı değeri taşıyanlar** bir
araya gelecek şekilde gruplara ayırır. Toplama fonksiyonları sonra **her grup için ayrı**
çalışır:

```sql
SELECT sezon, SUM(ev_gol + dep_gol) AS toplam_gol
FROM maclar
GROUP BY sezon;
```

Sonuçta her sezon için bir satır gelir. Örnek sorguyu çalıştır, sezon başına maç
sayısının ne kadar değiştiğine bak: lig her zaman aynı sayıda takımla oynanmamış.

## Kural: SELECT'te ne olabilir?

Gruplanmış bir sorguda `SELECT` satırına iki tür şey yazarsın:

1. `GROUP BY`'da yazdığın sütunlar (burada `sezon`),
2. toplama fonksiyonları (`COUNT`, `SUM`, `AVG`...).

`SELECT sezon, ev_sahibi, COUNT(*) ... GROUP BY sezon` yazarsan, bir sezonda onlarca ev
sahibi varken hangisinin gösterileceği belli değildir. Çoğu veri tabanı hata verir;
SQLite ise gruptan rastgele bir değer gösterir. İkisi de istediğin şey değildir.

## Sıra: WHERE → GROUP BY → ORDER BY

Bir sorgunun parçaları şu sırayla yazılır:

```sql
SELECT ...
FROM ...
WHERE ...      -- önce satırları süz
GROUP BY ...   -- sonra kalanları grupla
ORDER BY ...   -- en sonda sırala
LIMIT ...;
```

`WHERE` gruplamadan **önce** çalışır: "Seyircisiz maçları sezonlara göre say" dersen
önce seyircisiz maçlar seçilir, sonra gruplanır.

## Hesaplanan değere göre gruplamak

Gruplama sütunu tablodaki hazır bir sütun olmak zorunda değil. `CASE` ile ürettiğin
bir değere takma ad verip ona göre de gruplayabilirsin (`GROUP BY sonuc`). Birden çok
sütunla da gruplayabilirsin: `GROUP BY sezon, ev_sahibi` her sezon–takım çifti için bir satır verir.

## Biliyor muydun?

Maç başına en çok gol 2000-01 sezonunda atıldı: ortalama 3,32. En az gol ise 1973-74
sezonunda: maç başına 1,69. Toplam gol rekoru 1.032 golle 1987-88 sezonunda.
