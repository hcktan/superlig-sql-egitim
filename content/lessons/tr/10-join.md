---
number: 10
title: Tabloları birleştirmek
description: JOIN ile maçları takım bilgileriyle birleştir; LEFT JOIN ve boş değerleri (NULL) tanı.
learned: ["JOIN", "ON", "LEFT JOIN", "NULL", "IS NULL"]
example:
  caption: Her maçın yanına ev sahibi takımın şehrini getiren sorgu. maclar tablosunda şehir yok; takimlar tablosundan geliyor.
  sql: |
    SELECT m.tarih, m.ev_sahibi, t.sehir, m.deplasman
    FROM maclar AS m
    JOIN takimlar AS t ON m.ev_sahibi = t.ad
    WHERE m.sezon = '2019-20';
exercises:
  - id: "10-1"
    task: "**Şehirlere** göre iç saha maçı sayısını bul: ev sahibi takımın `sehir` değeri ve o şehirde oynanan maç sayısı. En çok maçtan başlayarak **ilk 5 şehri** getir."
    hint: "`maclar` ile `takimlar`'ı `m.ev_sahibi = t.ad` üzerinden birleştir, `GROUP BY t.sehir`, sonra `ORDER BY` ve `LIMIT 5`."
    solution: |
      SELECT t.sehir, COUNT(*) AS mac_sayisi
      FROM maclar AS m
      JOIN takimlar AS t ON m.ev_sahibi = t.ad
      GROUP BY t.sehir
      ORDER BY mac_sayisi DESC
      LIMIT 5;
    ordered: true
  - id: "10-2"
    task: "**Rengi kayıtlı olmayan** takımların sayısını bul."
    hint: "Boş değer `= NULL` ile değil, `IS NULL` ile aranır."
    solution: "SELECT COUNT(*) FROM takimlar WHERE renkler IS NULL;"
    ordered: false
  - id: "10-3"
    task: "**Rengi kayıtlı olan** her takımın iç sahada oynadığı maç sayısını getir: takım adı, `renkler` ve maç sayısı."
    hint: "`JOIN` sonrası `WHERE t.renkler IS NOT NULL`, sonra `GROUP BY t.ad, t.renkler`."
    solution: |
      SELECT t.ad, t.renkler, COUNT(*)
      FROM maclar AS m
      JOIN takimlar AS t ON m.ev_sahibi = t.ad
      WHERE t.renkler IS NOT NULL
      GROUP BY t.ad, t.renkler;
    ordered: false
  - id: "10-4"
    task: "**Aynı şehrin iki takımı** arasında kaç maç oynanmış? Şehre göre say: `sehir` ve maç sayısı, en çoktan başlayarak."
    hint: "`takimlar`'ı iki kez, iki farklı takma adla birleştir: biri ev sahibi için (`ON m.ev_sahibi = e.ad`), biri deplasman için (`ON m.deplasman = d.ad`). Sonra `WHERE e.sehir = d.sehir`."
    solution: |
      SELECT e.sehir, COUNT(*) AS mac_sayisi
      FROM maclar AS m
      JOIN takimlar AS e ON m.ev_sahibi = e.ad
      JOIN takimlar AS d ON m.deplasman = d.ad
      WHERE e.sehir = d.sehir
      GROUP BY e.sehir
      ORDER BY mac_sayisi DESC;
    ordered: true
  - id: "10-5"
    task: "**2019-20 sezonunda iç sahada hiç maçı olmayan** takımların adlarını getir."
    hint: "`takimlar`'dan başla ve `LEFT JOIN maclar AS m ON m.ev_sahibi = t.ad AND m.sezon = '2019-20'` yaz. Eşi bulunmayan takımlarda `m.mac_id` boş kalır: `WHERE m.mac_id IS NULL`."
    solution: |
      SELECT t.ad
      FROM takimlar AS t
      LEFT JOIN maclar AS m
        ON m.ev_sahibi = t.ad AND m.sezon = '2019-20'
      WHERE m.mac_id IS NULL;
    ordered: false
---

Hangi şehir en çok Süper Lig maçına ev sahipliği yaptı? `maclar` tablosunda şehir
yok; şehir `takimlar` tablosunda. Cevap için iki tabloyu **yan yana koyman** gerekiyor.

## JOIN

`JOIN` (birleştirme) iki tablonun satırlarını, bir koşula göre eşleştirerek tek bir
tablo gibi kullanmanı sağlar. Bizim koşulumuz: maçtaki ev sahibi adı, takımlar
tablosundaki ad ile aynı olsun.

```sql
SELECT m.tarih, m.ev_sahibi, t.sehir
FROM maclar AS m
JOIN takimlar AS t ON m.ev_sahibi = t.ad;
```

- `AS m`, `AS t` tablolara kısa takma ad verir. Sütunları artık `m.tarih`, `t.sehir`
  diye, hangi tablodan geldiğini belirterek yazarsın.
- `ON` eşleştirme koşuludur. Her maç satırı, adı tutan takım satırıyla birleşir.

Birleşmiş tabloyla bildiğin her şeyi yapabilirsin: `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`.

Aynı tabloyu iki kez de birleştirebilirsin. Deplasman takımının şehri de lazımsa
`takimlar`'ı ikinci kez, başka bir takma adla eklersin (Alıştırma 10-4).

## Boş değer: NULL

`takimlar` tablosunu aç: 72 takımdan 60'ının `renkler` sütunu boş. SQL'de boş değere
`NULL` denir ve "bilinmiyor" anlamına gelir. Sıfır ya da boş metin değildir.

`NULL` hiçbir şeye eşit değildir, kendisine bile. Bu yüzden `renkler = NULL` hiçbir
satır getirmez. Doğrusu: `renkler IS NULL` ya da `renkler IS NOT NULL`.

Bunun bir sonucu daha var: şehri bilinmeyen dört takım (`sehir IS NULL`) Alıştırma
10-4'teki "aynı şehir" sayımına girmez. Veri bilmediği şeyi eşleştirmez.

## LEFT JOIN

Düz `JOIN` yalnızca **eşi bulunan** satırları tutar. `LEFT JOIN` ise soldaki tablonun
(ilk yazdığın) **tüm satırlarını** tutar; sağda eşi yoksa sağdaki sütunlar `NULL` olur.

"2019-20'de iç sahada hiç oynamayan takımlar" sorusunu düşün. Eşleşme koşuluna sezonu
da eklersin: `ON m.ev_sahibi = t.ad AND m.sezon = '2019-20'`. O sezon oynamayan takımın
eşi bulunmaz, `m` sütunları `NULL` kalır; `WHERE m.mac_id IS NULL` onları yakalar.

> Sezon koşulunu `ON` yerine `WHERE`'e yazarsan, `NULL` satırlar süzgeçte elenir ve
> sorgu düz `JOIN` gibi davranır. `LEFT JOIN`'de "eşleştirme koşulu" `ON`'a yazılır.

## Biliyor muydun?

Verideki iç saha maçlarının 4.741'i İstanbul takımlarının evinde oynandı; bu tüm
maçların yüzde 26,5'i. Aynı şehrin iki takımı arasında 1.664 maç var; 1.132'si İstanbul'da.
