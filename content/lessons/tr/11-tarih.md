---
number: 11
title: Tarihlerle çalışmak
description: Tarihleri karşılaştır, strftime ile yıl, ay ve gün bilgisini çıkar, iki tarih arasındaki farkı hesapla.
learned: ["strftime()", "julianday()"]
example:
  caption: Her takvim yılında oynanan maç sayısı. strftime('%Y', tarih) tarihten yalnızca yılı alır.
  sql: |
    SELECT strftime('%Y', tarih) AS yil, COUNT(*) AS mac_sayisi
    FROM maclar
    GROUP BY yil
    ORDER BY yil;
exercises:
  - id: "11-1"
    task: "**2000 takvim yılında** (1 Ocak – 31 Aralık 2000) kaç maç oynandı?"
    hint: "Tarihler metin olarak saklanıyor ama `YYYY-AA-GG` biçimi sayesinde karşılaştırılabilir: `tarih BETWEEN '2000-01-01' AND '2000-12-31'`."
    solution: "SELECT COUNT(*) FROM maclar WHERE tarih BETWEEN '2000-01-01' AND '2000-12-31';"
    ordered: false
  - id: "11-2"
    task: "**Aylara göre** maç sayısını getir: ay numarası (`'01'`, `'02'`...) ve o ayda oynanan maç sayısı, ay sırasıyla."
    hint: "`strftime('%m', tarih)` ayı iki basamaklı metin olarak verir. Buna takma ad ver, gruplayıp sırala."
    solution: |
      SELECT strftime('%m', tarih) AS ay, COUNT(*)
      FROM maclar
      GROUP BY ay
      ORDER BY ay;
    ordered: true
  - id: "11-3"
    task: "**Haftanın günlerine göre** maç sayısını getir: gün numarası ve maç sayısı, gün numarası sırasıyla. (SQLite'ta `0` Pazar, `6` Cumartesi.)"
    hint: "`strftime('%w', tarih)` haftanın gününü `'0'` ile `'6'` arasında verir."
    solution: |
      SELECT strftime('%w', tarih) AS gun, COUNT(*)
      FROM maclar
      GROUP BY gun
      ORDER BY gun;
    ordered: true
  - id: "11-4"
    task: "**Fenerbahçe**'nin **2020 takvim yılında** oynadığı maçları getir: `tarih`, `ev_sahibi`, `deplasman`, `ev_gol`, `dep_gol`, tarih sırasıyla."
    hint: "Fenerbahçe ev sahibi **ya da** deplasman olabilir; bu iki koşulu paranteze al. Yıl için `strftime('%Y', tarih) = '2020'`."
    solution: |
      SELECT tarih, ev_sahibi, deplasman, ev_gol, dep_gol
      FROM maclar
      WHERE (ev_sahibi = 'Fenerbahçe' OR deplasman = 'Fenerbahçe')
        AND strftime('%Y', tarih) = '2020'
      ORDER BY tarih;
    ordered: true
  - id: "11-5"
    task: "**2019-20** sezonunun ilk maçı ile son maçı arasında **kaç gün** var? Tek bir sayı getir."
    hint: "`julianday(tarih)` bir tarihi gün sayısına çevirir. `julianday(MAX(tarih)) - julianday(MIN(tarih))`."
    solution: "SELECT julianday(MAX(tarih)) - julianday(MIN(tarih)) FROM maclar WHERE sezon = '2019-20';"
    ordered: false
---

Süper Lig maçları en çok hangi ayda, haftanın hangi gününde oynanır? Bu soruların
cevabı `tarih` sütununda saklı; ama "ay" ya da "gün" diye ayrı bir sütun yok. Onu
tarihten çıkarman gerekiyor.

## Tarih metindir, ama akıllı bir metin

SQLite'ın ayrı bir tarih türü yok. Bu veri tabanında tarihler `'2020-03-13'` gibi
**YYYY-AA-GG** biçiminde metin olarak saklanıyor. Bu biçimin güzel bir özelliği var:
alfabetik sıra, zaman sırasıyla aynı. Bu yüzden tarihleri doğrudan karşılaştırabilirsin:

```sql
SELECT COUNT(*)
FROM maclar
WHERE tarih >= '2020-03-13';
```

`BETWEEN`, `ORDER BY tarih`, `MIN(tarih)` ve `MAX(tarih)` da aynı nedenle doğru çalışır.
Bir tek şart var: karşılaştırdığın değer de aynı biçimde yazılmalı (`'2020-3-13'` değil,
`'2020-03-13'`).

## strftime: tarihten parça almak

`strftime(biçim, tarih)` tarihten istediğin parçayı metin olarak çıkarır:

| Biçim | Verdiği | Örnek (`2020-03-13`) |
|---|---|---|
| `'%Y'` | yıl | `'2020'` |
| `'%m'` | ay | `'03'` |
| `'%d'` | ayın günü | `'13'` |
| `'%w'` | haftanın günü (0 = Pazar) | `'5'` (Cuma) |

Sonuç **metindir**. Karşılaştırırken tırnak kullan: `strftime('%Y', tarih) = '2020'`.

> Takvim yılı ile sezon aynı şey değil. 2019-20 sezonu 2019 yazında başlayıp 2020'de
> bitti; `strftime('%Y', tarih) = '2020'` yalnızca sezonun 2020'deki maçlarını getirir.

## İki tarih arasındaki fark

`julianday(tarih)` bir tarihi, çok eski bir başlangıç noktasından beri geçen gün sayısına
çevirir. İki tarihin `julianday` değerini çıkarırsan aradaki gün sayısını bulursun.
Sonuç ondalıklı bir sayıdır (`345.0` gibi), çünkü `julianday` saati de hesaba katar.

## Biliyor muydun?

Verideki 17.898 maçın 11.070'i Pazar günü oynandı; yaklaşık her 10 maçtan 6'sı.
2019-20 sezonunda verideki maçlar 17 Mart 2020'de kesiliyor ve 12 Haziran 2020'de yeniden
başlıyor: lig, COVID-19 salgını nedeniyle ertelenmişti
([2019-20 Süper Lig, Vikipedi](https://tr.wikipedia.org/wiki/2019-20_S%C3%BCper_Lig)). Bu yüzden o sezonun ilk ve son maçı arasında 345 gün var.
