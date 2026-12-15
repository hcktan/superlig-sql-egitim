---
number: 2
title: Sayılarla filtrelemek
description: WHERE ile yalnızca bir koşula uyan satırları getir; =, >, <, AND ve OR kullan.
learned: ["WHERE", "=, >, <", "AND", "OR"]
example:
  caption: Ev sahibinin 7 ya da daha fazla gol attığı maçlar. Sayıyı değiştirip yeniden çalıştır.
  sql: |
    SELECT tarih, ev_sahibi, deplasman, ev_gol, dep_gol
    FROM maclar
    WHERE ev_gol >= 7;
exercises:
  - id: "2-1"
    task: "Deplasman takımının **6 ya da daha fazla** gol attığı maçları getir. Sütunlar: `tarih`, `ev_sahibi`, `deplasman`, `ev_gol`, `dep_gol`."
    hint: "Koşul `dep_gol` sütunu üzerinde: `WHERE dep_gol >= 6`."
    solution: "SELECT tarih, ev_sahibi, deplasman, ev_gol, dep_gol FROM maclar WHERE dep_gol >= 6;"
    ordered: false
  - id: "2-2"
    task: "Kuruluş yılı **1910'dan önce** olan takımların **adını** ve **kuruluş yılını** getir."
    hint: "Bu kez tablo `takimlar`, sütunlar `ad` ve `kurulus_yili`. \"Önce\" demek \"küçük\" demek: `<`."
    solution: "SELECT ad, kurulus_yili FROM takimlar WHERE kurulus_yili < 1910;"
    ordered: false
  - id: "2-3"
    task: "**0-0** biten maçları getir. Sütunlar: `tarih`, `ev_sahibi`, `deplasman`."
    hint: "İki koşulun ikisi de doğru olmalı: `ev_gol = 0 AND dep_gol = 0`."
    solution: "SELECT tarih, ev_sahibi, deplasman FROM maclar WHERE ev_gol = 0 AND dep_gol = 0;"
    ordered: false
  - id: "2-4"
    task: "**İki takımın da** en az bir kırmızı kart gördüğü maçları getir. Sütunlar: `tarih`, `ev_sahibi`, `deplasman`, `ev_kirmizi`, `dep_kirmizi`."
    hint: "\"En az bir\" demek \"sıfırdan büyük\" demek. İki koşulu `AND` ile bağla: `ev_kirmizi > 0 AND dep_kirmizi > 0`."
    solution: "SELECT tarih, ev_sahibi, deplasman, ev_kirmizi, dep_kirmizi FROM maclar WHERE ev_kirmizi > 0 AND dep_kirmizi > 0;"
    ordered: false
  - id: "2-5"
    task: "Takımlardan **herhangi birinin** 7 ya da daha fazla gol attığı maçları getir: ev sahibi de olabilir, deplasman takımı da. Sütunlar: `tarih`, `ev_sahibi`, `deplasman`, `ev_gol`, `dep_gol`."
    hint: "İki koşuldan biri doğruysa yeter. Bunun için `OR` kullan: `ev_gol >= 7 OR dep_gol >= 7`."
    solution: "SELECT tarih, ev_sahibi, deplasman, ev_gol, dep_gol FROM maclar WHERE ev_gol >= 7 OR dep_gol >= 7;"
    ordered: false
---

Ligde ev sahibi takımların 7 ya da daha fazla gol attığı maçlar hangileri? 17.898 maçı tek tek
gözden geçirmek yerine veri tabanına bir **koşul (condition)** verip yalnızca ona uyan satırları
isteyebilirsin.

## WHERE

`WHERE`, sorgunun `FROM` kısmından sonra gelir ve hangi **satırları (row)** istediğini söyler:

```sql
SELECT sütunlar
FROM tablo_adı
WHERE koşul;
```

Veri tabanı tablodaki her satıra bakar, koşul o satır için doğruysa satırı sonuca ekler,
değilse atlar. `SELECT` hâlâ hangi sütunları göreceğini belirler; `WHERE` ise hangi satırları.

## Karşılaştırma işaretleri

Sayılarla şu işaretleri kullanırsın:

| İşaret | Anlamı | Örnek |
|---|---|---|
| `=` | eşit | `hafta = 1` |
| `<>` | eşit değil | `dep_gol <> 0` |
| `>` | büyük | `ev_gol > 3` |
| `<` | küçük | `kurulus_yili < 1920` |
| `>=` | büyük ya da eşit | `ev_gol >= 7` |
| `<=` | küçük ya da eşit | `dep_gol <= 1` |

## AND ve OR

Bazen tek koşul yetmez. 0-0 biten maçları istiyorsan iki şey birden doğru olmalı: ev sahibi gol
atmamış **ve** deplasman takımı gol atmamış.

- `AND` (ve): iki koşulun **ikisi de** doğruysa satır gelir.
  `WHERE ev_gol = 0 AND dep_gol = 0`
- `OR` (veya): koşullardan **en az biri** doğruysa satır gelir.
  `WHERE ev_gol >= 7 OR dep_gol >= 7`

İkisi arasındaki farkı bir kez daha düşün: `AND` sonucu daraltır, `OR` genişletir.

`AND` ile `OR`'u aynı koşulda birlikte kullanacaksan parantez koy:
`WHERE (ev_gol >= 5 OR dep_gol >= 5) AND hafta = 1`. Parantez, hangi koşulların birlikte
değerlendirileceğini açıkça söyler.

## Boş değerler

`takimlar` tablosunda bazı takımların kuruluş yılı boş (NULL). Boş bir değer hiçbir sayıdan ne
büyük ne küçüktür, bu yüzden `kurulus_yili < 1910` gibi bir koşulda bu takımlar sonuca gelmez.
Bunu aklında tut; ileride yeniden karşına çıkacak.

## Biliyor muydun?

Veri setinde bir takımın tek maçta 10 gol attığı yalnızca bir maç var: 15 Ekim 1989'da Beşiktaş,
Adana Demirspor'u 10-0 yenmiş. Kendin bul:
`SELECT tarih, ev_sahibi, deplasman, ev_gol, dep_gol FROM maclar WHERE ev_gol >= 10 OR dep_gol >= 10;`
