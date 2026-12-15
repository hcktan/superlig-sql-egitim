---
number: 3
title: Metinlerle filtrelemek
description: Takım adları, şehirler ve tarihler üzerinde =, LIKE, IN ve BETWEEN ile filtre kur.
learned: ["LIKE", "%", "IN", "BETWEEN"]
example:
  caption: Fenerbahçe'nin kendi sahasında Galatasaray'ı ağırladığı maçlar. Takım adlarını değiştirip başka bir eşleşmeye bak.
  sql: |
    SELECT tarih, ev_sahibi, deplasman, ev_gol, dep_gol
    FROM maclar
    WHERE ev_sahibi = 'Fenerbahçe' AND deplasman = 'Galatasaray';
exercises:
  - id: "3-1"
    task: "Şehri **İzmir** olan takımların **adını** getir."
    hint: "Metni tek tırnak içine yaz: `WHERE sehir = 'İzmir'`. Baştaki harf büyük noktalı İ."
    solution: "SELECT ad FROM takimlar WHERE sehir = 'İzmir';"
    ordered: false
  - id: "3-2"
    task: "Adı **Ankara** ile başlayan takımların **adını** getir."
    hint: "`LIKE` ile `%` kullan: `'Ankara%'` \"Ankara ile başlayan, sonrası ne olursa olsun\" demek."
    solution: "SELECT ad FROM takimlar WHERE ad LIKE 'Ankara%';"
    ordered: false
  - id: "3-3"
    task: "Şehri **Trabzon**, **Rize** ya da **Giresun** olan takımların **adını** ve **şehrini** getir."
    hint: "Üç `OR` yazmak yerine `IN` kullan: `sehir IN ('Trabzon', 'Rize', 'Giresun')`."
    solution: "SELECT ad, sehir FROM takimlar WHERE sehir IN ('Trabzon', 'Rize', 'Giresun');"
    ordered: false
  - id: "3-4"
    task: "Fenerbahçe'nin **2010 yılında** (1 Ocak ile 31 Aralık 2010 arasında) kendi sahasında oynadığı maçları getir. Sütunlar: `tarih`, `deplasman`, `ev_gol`, `dep_gol`."
    hint: "İki koşul gerekiyor: `ev_sahibi = 'Fenerbahçe'` ve `tarih BETWEEN '2010-01-01' AND '2010-12-31'`. Aralarına `AND` koy."
    solution: "SELECT tarih, deplasman, ev_gol, dep_gol FROM maclar WHERE ev_sahibi = 'Fenerbahçe' AND tarih BETWEEN '2010-01-01' AND '2010-12-31';"
    ordered: false
  - id: "3-5"
    task: "Fenerbahçe ile Galatasaray arasında oynanan **bütün** maçları getir: hangisi ev sahibi olursa olsun. Sütunlar: `tarih`, `ev_sahibi`, `deplasman`, `ev_gol`, `dep_gol`."
    hint: "Ev sahibi bu iki takımdan biri, deplasman da bu iki takımdan biri olmalı: iki ayrı `IN ('Fenerbahçe', 'Galatasaray')` koşulunu `AND` ile bağla. Bir takım kendisiyle oynamadığı için bu yeterli."
    solution: "SELECT tarih, ev_sahibi, deplasman, ev_gol, dep_gol FROM maclar WHERE ev_sahibi IN ('Fenerbahçe', 'Galatasaray') AND deplasman IN ('Fenerbahçe', 'Galatasaray');"
    ordered: false
---

Fenerbahçe kendi sahasında Galatasaray'ı kaç kez ağırlamış, skorlar neymiş? Bu kez koşulumuz bir
sayı değil, bir **metin (text)**: takımın adı. `WHERE` metinlerle de çalışır; yalnızca birkaç
kuralı bilmen gerekiyor.

## Metinler tırnak içinde

SQL'de metin değerleri **tek tırnak** içine yazılır:

```sql
WHERE ev_sahibi = 'Fenerbahçe'
```

Tırnak olmadan veri tabanı `Fenerbahçe` kelimesini bir sütun adı sanar ve hata verir. Sütun adları
tırnaksız, metin değerleri tırnaklı.

`=` ile metin karşılaştırırken yazım birebir aynı olmalı: `'fenerbahçe'` ya da `'Fenerbahce'`
yazarsan hiçbir satır gelmez. Takım adlarının tam yazımını `SELECT ad FROM takimlar;` ile
görebilirsin.

Metin karşılaştırmada da `<>` (eşit değil) çalışır: `WHERE ev_sahibi <> 'Fenerbahçe'`
Fenerbahçe dışındaki bütün ev sahiplerini getirir. Metin koşullarını sayı koşullarıyla `AND` ve
`OR` kullanarak birleştirebilirsin: `WHERE ev_sahibi = 'Fenerbahçe' AND ev_gol >= 5`.

## LIKE: kalıba uyanlar

Adın tamamını bilmiyorsan ya da bir kalıba uyan bütün değerleri istiyorsan `LIKE` kullanırsın.
`%` işareti "burada herhangi bir metin olabilir (hiç olmayabilir de)" demektir:

- `ad LIKE 'Ankara%'`: Ankara ile başlayanlar
- `ad LIKE '%spor'`: spor ile bitenler
- `ad LIKE '%Demir%'`: içinde Demir geçenler

Bu sitedeki veri tabanında `LIKE`, İngilizce harflerde büyük-küçük harf ayırmaz ama Türkçe
harflerde (`İ`, `ı`, `Ş`, `ş` gibi) ayırır. Emin değilsen değeri verideki gibi yaz.

## IN: listedekilerden biri

Bir sütunun birkaç değerden biri olmasını istiyorsan, `OR`'ları art arda yazmak yerine `IN`
kullanırsın:

```sql
WHERE sehir IN ('Trabzon', 'Rize', 'Giresun')
```

Bu koşul `sehir = 'Trabzon' OR sehir = 'Rize' OR sehir = 'Giresun'` ile aynı işi yapar, ama
daha kısa ve okunaklıdır. Listedeki değerleri virgülle ayırırsın; her biri tırnak içinde.

## BETWEEN: iki değer arası

`BETWEEN a AND b`, a ile b arasındaki değerleri **uçlar dahil** getirir. Sayılarla da çalışır
(`kurulus_yili BETWEEN 1920 AND 1930`), tarihlerle de. Bu veri tabanında tarihler
`'YYYY-AA-GG'` biçiminde metin olarak durur, örneğin `'2010-05-16'`. Bu biçim yıl, ay, gün
sırasıyla yazıldığı için metin sıralaması takvim sıralamasıyla aynıdır:

```sql
WHERE tarih BETWEEN '2010-01-01' AND '2010-12-31'
```

## Biliyor muydun?

`takimlar` tablosundaki 72 takımın 46'sının adı "spor" ile bitiyor: Adanaspor, Bursaspor,
Trabzonspor gibi. Kendin say:
`SELECT ad FROM takimlar WHERE ad LIKE '%spor';`
