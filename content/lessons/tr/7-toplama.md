---
number: 7
title: Toplama fonksiyonları
description: COUNT, SUM, AVG, MIN ve MAX ile binlerce satırı tek bir sayıya indir.
learned: ["COUNT()", "SUM()", "AVG()", "MIN()", "MAX()", "COUNT(DISTINCT)", "ROUND()"]
example:
  caption: Bütün maçları tek satırda özetleyen sorgu. Her fonksiyon tüm satırlara bakıp tek bir değer döndürür.
  sql: |
    SELECT COUNT(*) AS mac_sayisi,
           SUM(ev_gol + dep_gol) AS toplam_gol,
           AVG(ev_gol + dep_gol) AS mac_basina_gol,
           MAX(ev_gol) AS en_cok_ev_golu,
           MIN(tarih) AS ilk_mac
    FROM maclar;
exercises:
  - id: "7-1"
    task: "Veri tabanında **kaç maç** var? Tek bir sayı getir."
    hint: "`COUNT(*)` tablodaki satırları sayar."
    solution: "SELECT COUNT(*) FROM maclar;"
    ordered: false
  - id: "7-2"
    task: "**2019-20** sezonunda toplam **kaç gol** atıldı?"
    hint: "Önce `WHERE` ile sezonu seç, sonra `SUM(ev_gol + dep_gol)` ile iki takımın gollerini topla."
    solution: "SELECT SUM(ev_gol + dep_gol) FROM maclar WHERE sezon = '2019-20';"
    ordered: false
  - id: "7-3"
    task: "Bir maçta **ev sahibinin attığı en çok golü** ve **deplasman takımının attığı en çok golü** bu sırayla, tek satırda getir."
    hint: "Aynı `SELECT` içinde iki ayrı `MAX` kullanabilirsin: `MAX(ev_gol), MAX(dep_gol)`."
    solution: "SELECT MAX(ev_gol), MAX(dep_gol) FROM maclar;"
    ordered: false
  - id: "7-4"
    task: "**Fenerbahçe**'nin iç sahada (ev sahibi olduğu maçlarda) maç başına attığı **ortalama gol** kaç? Sonucu `ROUND(..., 2)` ile iki basamağa yuvarla."
    hint: "`WHERE ev_sahibi = 'Fenerbahçe'` ile süz, sonra `ROUND(AVG(ev_gol), 2)`."
    solution: "SELECT ROUND(AVG(ev_gol), 2) FROM maclar WHERE ev_sahibi = 'Fenerbahçe';"
    ordered: false
  - id: "7-5"
    task: "Tüm maçlarda **ev sahibi kaç kez kazandı**, **deplasman takımı kaç kez kazandı**, **kaç maç berabere bitti**? Üç sayıyı bu sırayla tek satırda getir."
    hint: "Ders 6'daki `CASE` ile her maça 1 ya da 0 ver, sonra topla: `SUM(CASE WHEN ev_gol > dep_gol THEN 1 ELSE 0 END)`. Diğer iki sayı için koşulu değiştir."
    solution: |
      SELECT SUM(CASE WHEN ev_gol > dep_gol THEN 1 ELSE 0 END),
             SUM(CASE WHEN ev_gol < dep_gol THEN 1 ELSE 0 END),
             SUM(CASE WHEN ev_gol = dep_gol THEN 1 ELSE 0 END)
      FROM maclar;
    ordered: false
---

62 sezonda kaç maç oynandı? Kaç gol atıldı? Bir maçta en fazla kaç gol görüldü?
Bu soruların cevabı tek tek satırlarda değil, **bütün satırların özetinde**. 17 bin
satırı gözle toplayamazsın; SQL bunu senin yerine yapar.

## Beş toplama fonksiyonu

Toplama fonksiyonları (aggregate functions) bir sütundaki **çok sayıda değeri alır,
tek bir değer döndürür**:

| Fonksiyon | Ne yapar? |
|---|---|
| `COUNT(*)` | Satırları sayar |
| `SUM(sütun)` | Değerleri toplar |
| `AVG(sütun)` | Ortalamayı (average) alır |
| `MIN(sütun)` | En küçük değeri bulur |
| `MAX(sütun)` | En büyük değeri bulur |

Örnek sorguyu çalıştır: 17.898 satırlık tablo tek bir satıra iner. `WHERE` ile
birlikte kullandığında fonksiyonlar yalnızca **süzgeçten geçen satırlara** bakar:

```sql
SELECT COUNT(*)
FROM maclar
WHERE ev_sahibi = 'Fenerbahçe';
```

Fonksiyonun içine tek bir sütun değil, bir ifade de yazabilirsin: `SUM(ev_gol + dep_gol)`
her maçın toplam golünü hesaplar, sonra hepsini toplar.

## MIN ve MAX yalnızca sayılar için değil

`MIN(tarih)` en eski tarihi verir. Tarihler `YYYY-AA-GG` biçiminde saklandığı için
alfabetik sıra ile zaman sırası aynıdır. `MIN(ev_sahibi)` de alfabede ilk gelen takımı verir.

## Saymanın iki yolu daha

- `COUNT(sütun)`: o sütunu **boş olmayan** satırları sayar. `takimlar` tablosunda
  `COUNT(*)` 72, `COUNT(renkler)` ise 12 verir; çünkü 60 takımın rengi kayıtlı değil.
  Boş değerlere Ders 10'da döneceğiz.
- `COUNT(DISTINCT sütun)`: **farklı** değerleri sayar. `COUNT(DISTINCT sezon)` sana
  kaç sezon olduğunu söyler: 62.

## Koşullu saymak: SUM + CASE

"Ev sahibi kaç maç kazandı?" sorusu için Ders 6'daki `CASE`'i kullan: kazandığı maça 1,
diğerlerine 0 ver, sonra topla. Toplam, koşulu sağlayan satır sayısıdır. Bu kalıbı
ileride çok kullanacağız.

> Ortalama gibi kesirli sonuçları `ROUND(değer, 2)` ile iki basamağa yuvarlayabilirsin.
> Alıştırmada yuvarlama istendiyse sen de aynı şekilde yuvarla, yoksa sonuç tutmaz.

## Biliyor muydun?

Verideki 17.898 maçta toplam 44.449 gol atıldı: maç başına ortalama 2,48 gol.
Tek maçta en çok gol 12: 16 Mayıs 1992'de Fenerbahçe, Gaziantepspor'u 8-4 yendi.
