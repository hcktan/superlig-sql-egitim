---
number: 12
title: Adım adım sorgular
description: Alt sorgu, WITH ve UNION ALL ile büyük bir soruyu küçük adımlara böl ve bir sezonun puan tablosunu sıfırdan kur.
learned: ["Alt sorgu", "WITH", "UNION ALL"]
example:
  caption: Fenerbahçe'nin 2019-20 maçları, Fenerbahçe'nin gözünden. UNION ALL ev ve deplasman maçlarını alt alta ekliyor, WITH bu ara sonuca bir ad veriyor.
  sql: |
    WITH fb AS (
      SELECT tarih, deplasman AS rakip, ev_gol AS attigi, dep_gol AS yedigi
      FROM maclar WHERE ev_sahibi = 'Fenerbahçe' AND sezon = '2019-20'
      UNION ALL
      SELECT tarih, ev_sahibi, dep_gol, ev_gol
      FROM maclar WHERE deplasman = 'Fenerbahçe' AND sezon = '2019-20'
    )
    SELECT * FROM fb ORDER BY tarih;
exercises:
  - id: "12-1"
    task: "Toplam golü, **tüm maçların ortalamasından fazla** olan kaç maç var?"
    hint: "Ortalamayı ayrı bir sorguyla bul ve parantez içinde koşula koy: `WHERE ev_gol + dep_gol > (SELECT AVG(ev_gol + dep_gol) FROM maclar)`."
    solution: |
      SELECT COUNT(*)
      FROM maclar
      WHERE ev_gol + dep_gol > (SELECT AVG(ev_gol + dep_gol) FROM maclar);
    ordered: false
  - id: "12-2"
    task: "**2019-20 sezonunda** ligde oynayan takımların **adını** ve **şehrini** `takimlar` tablosundan getir."
    hint: "Alt sorgu bir liste de döndürebilir: `WHERE ad IN (SELECT ev_sahibi FROM maclar WHERE sezon = '2019-20')`."
    solution: |
      SELECT ad, sehir
      FROM takimlar
      WHERE ad IN (SELECT ev_sahibi FROM maclar WHERE sezon = '2019-20');
    ordered: false
  - id: "12-3"
    task: "**Fenerbahçe**'nin **her sezon** attığı toplam golü getir (iç saha ve deplasman birlikte): `sezon` ve gol sayısı."
    hint: "Örnekteki gibi bir `WITH` yaz ama bu kez sezon ve atılan golü al, sezon filtresini kaldır. Sonra `GROUP BY sezon` ile `SUM(attigi)`."
    solution: |
      WITH fb AS (
        SELECT sezon, ev_gol AS attigi FROM maclar WHERE ev_sahibi = 'Fenerbahçe'
        UNION ALL
        SELECT sezon, dep_gol FROM maclar WHERE deplasman = 'Fenerbahçe'
      )
      SELECT sezon, SUM(attigi)
      FROM fb
      GROUP BY sezon;
    ordered: false
  - id: "12-4"
    task: "2019-20 sezonunda her takımın **oynadığı maç**, **galibiyet**, **beraberlik** ve **mağlubiyet** sayısını getir: `takim`, O, G, B, M bu sırayla."
    hint: "Önce `WITH` içinde her maçı iki kez yaz (ev sahibinin ve deplasmanın gözünden): `takim`, `attigi`, `yedigi`. Sonra `GROUP BY takim` ve her sonuç için `SUM(CASE ...)`."
    solution: |
      WITH t AS (
        SELECT ev_sahibi AS takim, ev_gol AS attigi, dep_gol AS yedigi
        FROM maclar WHERE sezon = '2019-20'
        UNION ALL
        SELECT deplasman, dep_gol, ev_gol
        FROM maclar WHERE sezon = '2019-20'
      )
      SELECT takim,
             COUNT(*),
             SUM(CASE WHEN attigi > yedigi THEN 1 ELSE 0 END),
             SUM(CASE WHEN attigi = yedigi THEN 1 ELSE 0 END),
             SUM(CASE WHEN attigi < yedigi THEN 1 ELSE 0 END)
      FROM t
      GROUP BY takim;
    ordered: false
  - id: "12-5"
    task: "**2019-20 puan tablosunu** kur: `takim`, O, G, B, M, atılan gol (AG), yenen gol (YG), averaj (AV = AG − YG) ve puan (P). Galibiyet **3**, beraberlik **1** puan. Puana göre azalan sırala; puan eşitse averaja, o da eşitse atılan gole göre (ikisi de azalan), en sonda takım adına göre."
    hint: "12-4'teki sorguya `SUM(attigi)`, `SUM(yedigi)`, farkları ve `SUM(CASE WHEN attigi > yedigi THEN 3 WHEN attigi = yedigi THEN 1 ELSE 0 END)` ekle. Sıralama: `ORDER BY p DESC, av DESC, ag DESC, takim`."
    solution: |
      WITH t AS (
        SELECT ev_sahibi AS takim, ev_gol AS attigi, dep_gol AS yedigi
        FROM maclar WHERE sezon = '2019-20'
        UNION ALL
        SELECT deplasman, dep_gol, ev_gol
        FROM maclar WHERE sezon = '2019-20'
      )
      SELECT takim,
             COUNT(*) AS o,
             SUM(CASE WHEN attigi > yedigi THEN 1 ELSE 0 END) AS g,
             SUM(CASE WHEN attigi = yedigi THEN 1 ELSE 0 END) AS b,
             SUM(CASE WHEN attigi < yedigi THEN 1 ELSE 0 END) AS m,
             SUM(attigi) AS ag,
             SUM(yedigi) AS yg,
             SUM(attigi) - SUM(yedigi) AS av,
             SUM(CASE WHEN attigi > yedigi THEN 3
                      WHEN attigi = yedigi THEN 1 ELSE 0 END) AS p
      FROM t
      GROUP BY takim
      ORDER BY p DESC, av DESC, ag DESC, takim;
    ordered: true
---

2019-20 sezonunu kim kazandı? Veri tabanında bir puan tablosu yok; yalnızca maçlar var.
Puan tablosunu **kendin kurman** gerekiyor. Bu, tek hamlede yazılacak bir sorgu değil;
onu adımlara böleceğiz.

## Alt sorgu: sorgunun içinde sorgu

Parantez içine yazılan bir `SELECT`'e alt sorgu (subquery) denir. Tek bir değer
döndürüyorsa bir sayı gibi kullanabilirsin:

```sql
SELECT COUNT(*) FROM maclar
WHERE ev_gol + dep_gol > (SELECT AVG(ev_gol + dep_gol) FROM maclar);
```

Bir sütun döndürüyorsa `IN` ile liste gibi kullanabilirsin:
`WHERE ad IN (SELECT ev_sahibi FROM maclar WHERE sezon = '2019-20')`.

## UNION ALL: alt alta eklemek

Puan tablosunun asıl zorluğu şu: her maç satırında **iki takım** var. Bir takımın
maçları kimi zaman `ev_sahibi`, kimi zaman `deplasman` sütununda. Çözüm: her maçı
**iki kez** yaz; bir kez ev sahibinin gözünden, bir kez deplasmanın gözünden.

`UNION ALL` iki sorgunun sonucunu **alt alta** ekler. İki sorgu aynı sayıda sütun
döndürmeli; sütun adları ilk sorgudan gelir. İkinci sorguda `dep_gol, ev_gol` sırasının
ters olduğuna dikkat et: deplasman takımının "attığı" gol `dep_gol`'dür.

> `UNION` (ALL olmadan) tekrar eden satırları siler. Aynı skorla biten iki maçı tek
> satıra indirebileceği için burada `UNION ALL` kullanıyoruz.

## WITH: ara sonuca bir ad vermek

`WITH ad AS (...)` bir sorgunun sonucuna geçici bir ad verir (common table expression,
kısaca CTE). Sonra o adı bir tablo gibi kullanırsın. Örnek sorguda `fb`, Fenerbahçe'nin
gözünden yazılmış maç listesi. Puan tablosu da üç adımda kurulur:

1. `WITH t AS (... UNION ALL ...)`: her takım–maç için bir satır: `takim`, `attigi`, `yedigi`.
2. `GROUP BY takim`: her takım için bir satır.
3. `SUM(CASE ...)`: galibiyet, beraberlik, mağlubiyet ve puan.

## Hangi puan sistemi?

Bugün galibiyet 3 puan. Ama hep böyle değildi: Türkiye'de 1. Lig'de galibiyete 3 puan
verilen ilk sezon 1987-88'dir
([1987-88 1.Lig, Vikipedi](https://en.wikipedia.org/wiki/1987%E2%80%9388_1.Lig));
öncesinde galibiyet 2 puandı. Bu derste yalnızca 2019-20'yi, yani 3 puan sistemini kullanıyoruz.

Kurduğun tablo **sahada alınan sonuçları** gösterir. Resmi tablolarda puan silme
cezaları ya da eşit puanda ikili averaj gibi kurallar sıralamayı değiştirebilir; bunlar
bu veride yok.

## Biliyor muydun?

Kurduğun 2019-20 tablosunun ilk üç sırası (Başakşehir FK 69, Trabzonspor 65, Beşiktaş 62
puan) [sezonun Vikipedi sayfasındaki](https://en.wikipedia.org/wiki/2019%E2%80%9320_S%C3%BCper_Lig)
resmi tabloyla aynı. Aynı yöntemi 1986-87'ye uygularsan Galatasaray ve Beşiktaş'ı 23'er
galibiyetle bulursun; o sezon geçerli olan 2 puan sistemiyle Galatasaray 54, Beşiktaş 53
puan toplar ve [kaynaktaki tablo](https://en.wikipedia.org/wiki/1986%E2%80%9387_1.Lig) da bunu gösterir.
