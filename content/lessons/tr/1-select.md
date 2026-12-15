---
number: 1
title: Sütun seçmek
description: SELECT ve FROM ile bir tablodan istediğin sütunları getir.
example:
  caption: Her maçın ev sahibini, deplasman takımını ve skorunu getiren sorgu. Çalıştır'a bas, sonra sorguyu değiştirip yeniden dene.
  sql: |
    SELECT ev_sahibi, deplasman, ev_gol, dep_gol
    FROM maclar;
exercises:
  - id: "1-1"
    task: "`takimlar` tablosundaki **tüm sütunları** getir."
    hint: "Tüm sütunlar için sütun adlarını tek tek yazmak yerine `*` kullanabilirsin."
    solution: "SELECT * FROM takimlar;"
    ordered: false
  - id: "1-2"
    task: "Her maçın yalnızca **tarihini**, **ev sahibini** ve **deplasman takımını** bu sırayla getir."
    hint: "Sütun adlarını virgülle ayırarak `SELECT` ile `FROM` arasına yaz. Sütun adlarını şema panelinde görebilirsin."
    solution: "SELECT tarih, ev_sahibi, deplasman FROM maclar;"
    ordered: false
  - id: "1-3"
    task: "Her maç için **sezonu**, **haftayı** ve **ilk yarı skorunu** (`ev_gol_iy`, `dep_gol_iy`) bu sırayla getir."
    hint: "Dört sütun gerekiyor: `sezon`, `hafta`, `ev_gol_iy`, `dep_gol_iy`."
    solution: "SELECT sezon, hafta, ev_gol_iy, dep_gol_iy FROM maclar;"
    ordered: false
---

<!-- TASLAK METİN: içerik oturumu tarafından yeniden yazılacak. -->

Veri tabanındaki bilgiler **tablolarda** durur. Bir tablo, bir hesap tablosuna benzer:
her **satır** bir kayıt (örneğin bir maç), her **sütun** o kaydın bir özelliğidir
(örneğin maçın tarihi ya da ev sahibi takım).

Bu sitede iki tablo var: maçların tutulduğu `maclar` ve takımların tutulduğu `takimlar`.
Hangi sütunların olduğunu **Tablolar** panelinden görebilirsin.

## SELECT ve FROM

Bir tablodan veri getirmek için `SELECT` sorgusu yazarız:

```sql
SELECT sütun1, sütun2
FROM tablo_adı;
```

- `SELECT` hangi **sütunları** istediğini söyler. Birden çok sütunu virgülle ayırırsın.
- `FROM` bu sütunların hangi **tablodan** geleceğini söyler.
- Sonuçtaki sütunlar, `SELECT` satırında yazdığın sırayla gelir.

## Tüm sütunlar: `*`

Bir tablonun bütün sütunlarını görmek istiyorsan sütun adlarını tek tek yazmak yerine
yıldız (`*`) kullanabilirsin:

```sql
SELECT *
FROM takimlar;
```

`*` yeni bir tabloyu tanımak için çok kullanışlıdır. Gerçek sorgularda ise genellikle
ihtiyacın olan sütunları açıkça yazmak daha iyidir: sonuç daha okunaklı olur.

> SQL anahtar kelimelerini (`SELECT`, `FROM`) büyük harfle yazmak bir alışkanlıktır,
> zorunlu değildir. Sorgunun sonundaki noktalı virgül (`;`) de tek sorguda isteğe bağlıdır.
