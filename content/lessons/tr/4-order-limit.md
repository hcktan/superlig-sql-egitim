---
number: 4
title: Sıralamak ve sınırlamak
description: ORDER BY ile sonuçları sırala, LIMIT ile ilk satırları al, DISTINCT ile tekrarları at.
learned: ["ORDER BY", "DESC", "LIMIT", "DISTINCT"]
example:
  caption: Ev sahibinin en çok gol attığı 5 maç. Eşit gol sayısında önce eski tarihli maç gelir.
  sql: |
    SELECT tarih, ev_sahibi, deplasman, ev_gol, dep_gol
    FROM maclar
    ORDER BY ev_gol DESC, tarih
    LIMIT 5;
exercises:
  - id: "4-1"
    task: "Veri setindeki **bütün sezonları** birer kez, eskiden yeniye sıralı getir."
    hint: "`SELECT DISTINCT sezon FROM maclar` tekrarları atar. Sonuna `ORDER BY sezon` ekle."
    solution: "SELECT DISTINCT sezon FROM maclar ORDER BY sezon;"
    ordered: true
  - id: "4-2"
    task: "Takımların geldiği **şehirleri** birer kez, alfabetik sırayla getir."
    hint: "`takimlar` tablosunda `sehir` sütunu: `SELECT DISTINCT sehir ... ORDER BY sehir`. Şehri boş olan takımlar yüzünden listenin başında bir boş (NULL) satır göreceksin; bu normal."
    solution: "SELECT DISTINCT sehir FROM takimlar ORDER BY sehir;"
    ordered: true
  - id: "4-3"
    task: "En **yeni** kurulmuş 3 takımın **adını** ve **kuruluş yılını** getir. En yeni olan en üstte olsun."
    hint: "Kuruluş yılına göre büyükten küçüğe sırala (`DESC`) ve `LIMIT 3` ekle."
    solution: "SELECT ad, kurulus_yili FROM takimlar ORDER BY kurulus_yili DESC LIMIT 3;"
    ordered: true
  - id: "4-4"
    task: "Fenerbahçe'nin veri setindeki **ilk 5 ev maçını** tarih sırasıyla getir. Sütunlar: `tarih`, `deplasman`, `ev_gol`, `dep_gol`."
    hint: "Sırayla: `WHERE ev_sahibi = 'Fenerbahçe'`, sonra `ORDER BY tarih`, en son `LIMIT 5`."
    solution: "SELECT tarih, deplasman, ev_gol, dep_gol FROM maclar WHERE ev_sahibi = 'Fenerbahçe' ORDER BY tarih LIMIT 5;"
    ordered: true
  - id: "4-5"
    task: "Deplasman takımının **en çok gol attığı 5 maçı** getir. Gol sayısı eşitse eski tarihli maç önce gelsin. Sütunlar: `tarih`, `ev_sahibi`, `deplasman`, `ev_gol`, `dep_gol`."
    hint: "İki sıralama ölçütü var: `ORDER BY dep_gol DESC, tarih`. Sonra `LIMIT 5`."
    solution: "SELECT tarih, ev_sahibi, deplasman, ev_gol, dep_gol FROM maclar ORDER BY dep_gol DESC, tarih LIMIT 5;"
    ordered: true
---

Süper Lig tarihinde ev sahibinin en çok gol attığı maçlar hangileri? `WHERE ev_gol >= 8` yazıp
bakabilirsin ama kaç gol olduğunu önceden bilmen gerekir. Daha iyisi: bütün maçları gole göre
büyükten küçüğe **sıralamak** ve yalnızca en üstteki birkaçını almak.

## ORDER BY

`ORDER BY`, sonucu bir sütuna göre sıralar ve sorgunun sonuna yakın yazılır:

```sql
SELECT sütunlar
FROM tablo_adı
WHERE koşul
ORDER BY sütun;
```

- Varsayılan sıralama **küçükten büyüğe**dir (`ASC`, ascending). Metinlerde alfabetik, tarihlerde
  eskiden yeniye.
- Büyükten küçüğe istiyorsan sütunun arkasına `DESC` (descending) yazarsın: `ORDER BY ev_gol DESC`.
- Birden çok sütuna göre sıralayabilirsin: `ORDER BY ev_gol DESC, tarih`. Önce gole göre sıralanır;
  gol sayısı eşit olan maçlar kendi aralarında tarihe göre sıralanır.

`ORDER BY` yazmazsan satırların hangi sırayla geleceğinin bir garantisi yoktur. Sıra önemliyse
her zaman `ORDER BY` yaz.

Boş (NULL) değerler bu veri tabanında küçükten büyüğe sıralamada en başa, `DESC` ile en sona gelir.

## LIMIT

`LIMIT`, sonuçtan yalnızca ilk birkaç satırı alır ve sorgunun en sonuna yazılır. `ORDER BY` ile
birlikte "en çok", "en az", "ilk", "son" gibi soruları cevaplar: `ORDER BY ev_gol DESC LIMIT 5`
"en çok gol atılan 5 ev maçı" demektir.

Eşitliklere dikkat: 8 gol atılan birden çok maç varsa ve sen yalnızca gole göre sıralarsan, bu
maçlardan hangisinin ilk 5'e gireceği belli değildir. İkinci bir sıralama sütunu (örneğin `tarih`)
eklemek sonucu her seferinde aynı yapar.

## DISTINCT

Bir sütunda hangi farklı değerlerin olduğunu görmek istersen `SELECT`'ten hemen sonra `DISTINCT`
yazarsın. `SELECT sezon FROM maclar` her maç için bir satır, yani 17.898 satır getirir;
`SELECT DISTINCT sezon FROM maclar` ise her sezonu yalnızca bir kez getirir.

## Biliyor muydun?

`takimlar` tablosundaki kuruluş yıllarına göre (kaynak: Wikidata) kuruluş yılı bilinen
takımların en eski üçü Beşiktaş (1903), Galatasaray (1905) ve
Fenerbahçe (1907). Kendin dene:
`SELECT ad, kurulus_yili FROM takimlar WHERE kurulus_yili > 0 ORDER BY kurulus_yili LIMIT 3;`
Buradaki `WHERE kurulus_yili > 0` koşulu, kuruluş yılı boş olan takımları dışarıda bırakır.
