---
number: 1
title: Sütun seçmek
description: SELECT ve FROM ile bir tablodan yalnızca istediğin sütunları getir.
learned: ["SELECT", "FROM", "*"]
example:
  caption: Her maçın ev sahibini, deplasman takımını ve skorunu getiren sorgu. Çalıştır'a bas, sonra sütunları değiştirip yeniden dene.
  sql: |
    SELECT ev_sahibi, deplasman, ev_gol, dep_gol
    FROM maclar;
exercises:
  - id: "1-1"
    task: "Her takımın yalnızca **adını** ve **şehrini** bu sırayla getir."
    hint: "`takimlar` tablosunda bu sütunların adı `ad` ve `sehir`. Aralarına virgül koy."
    solution: "SELECT ad, sehir FROM takimlar;"
    ordered: false
  - id: "1-2"
    task: "Her maçın **tarihini**, **ev sahibini** ve **deplasman takımını** bu sırayla getir."
    hint: "Sütun adlarını virgülle ayırarak `SELECT` ile `FROM` arasına yaz: `tarih`, `ev_sahibi`, `deplasman`."
    solution: "SELECT tarih, ev_sahibi, deplasman FROM maclar;"
    ordered: false
  - id: "1-3"
    task: "Her maç için **sezonu**, **haftayı** ve **ilk yarı skorunu** (`ev_gol_iy`, `dep_gol_iy`) bu sırayla getir."
    hint: "Dört sütun gerekiyor: `sezon`, `hafta`, `ev_gol_iy`, `dep_gol_iy`."
    solution: "SELECT sezon, hafta, ev_gol_iy, dep_gol_iy FROM maclar;"
    ordered: false
  - id: "1-4"
    task: "Skoru deplasman takımının gözünden yaz: önce **deplasman takımı**, sonra **deplasman golü**, sonra **ev sahibi**, en son **ev sahibi golü**."
    hint: "Sütunlar `SELECT` satırına yazdığın sırayla gelir: `deplasman, dep_gol, ev_sahibi, ev_gol`."
    solution: "SELECT deplasman, dep_gol, ev_sahibi, ev_gol FROM maclar;"
    ordered: false
---

Bir maçın skorunu öğrenmek için bütün tabloya bakmana gerek yok. Sana yalnızca dört bilgi lazım:
ev sahibi, deplasman takımı ve iki takımın golleri. Peki veri tabanından yalnızca bu dört
**sütunu (column)** nasıl istersin?

## SELECT ve FROM

Önceki derste `SELECT * FROM takimlar;` sorgusunu çalıştırdın. Şimdi bu sorgunun parçalarına
bakalım. Bir tablodan veri getiren sorgunun genel kalıbı şudur:

```sql
SELECT sütun1, sütun2
FROM tablo_adı;
```

- `SELECT` hangi **sütunları** istediğini söyler. Birden çok sütunu virgülle ayırırsın.
- `FROM` bu sütunların hangi **tablodan** geleceğini söyler.
- Sonuçtaki sütunlar, `SELECT` satırında yazdığın sırayla gelir. `ev_gol, dep_gol` yazarsan önce
  ev sahibinin golü gelir; `dep_gol, ev_gol` yazarsan önce deplasmanınki.

Sütun adlarını ezberlemen gerekmiyor. **Tablolar** panelinde her tablonun sütunları yazılı.
Sütun adını yanlış yazarsan veri tabanı sana "böyle bir sütun yok" der; yazımı kontrol edip
yeniden dene.

Sorguyu tek satıra da yazabilirsin, birkaç satıra da bölebilirsin. Veri tabanı için fark etmez.
Uzun sorgularda `SELECT` ve `FROM` kısımlarını ayrı satırlara yazmak okumayı kolaylaştırır.

## Tüm sütunlar: `*`

Bir tablonun bütün sütunlarını istiyorsan, adları tek tek yazmak yerine yıldız (`*`) kullanırsın.
`SELECT * FROM maclar;` maçların bütün sütunlarını getirir.

`*` yeni bir tabloyu tanımak için çok kullanışlıdır. Gerçek sorgularda ise genellikle ihtiyacın
olan sütunları açıkça yazmak daha iyidir: sonuç daha okunaklı olur ve neye baktığını bilirsin.

## Satırlar ne olacak?

Bu dersteki sorgular tablonun **bütün satırlarını (row)** getirir: `maclar` için 17.898 satır.
Sayfa bunların ilk 200'ünü gösterir. Hangi satırları istediğini seçmeyi sonraki iki derste
öğreneceksin.

> SQL anahtar kelimelerini (`SELECT`, `FROM`) büyük harfle yazmak bir alışkanlıktır, zorunlu
> değildir. Sorgunun sonundaki noktalı virgül (`;`) de tek sorguda isteğe bağlıdır.

## Biliyor muydun?

`maclar` tablosundaki ilk maçın (`mac_id` = 1) tarihi 21 Şubat 1959: Gençlerbirliği ile Adalet
1-1 berabere kalmış. Aynı gün 1. haftanın altı maçı oynanmış; bunlardan birinde Fenerbahçe,
MKE Ankaragücü'nü 3-1 yenmiş. `SELECT * FROM maclar;` sorgusunu çalıştırıp ilk satırlara bakarak
kendin de görebilirsin.
