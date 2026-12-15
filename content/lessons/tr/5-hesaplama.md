---
number: 5
title: Hesaplanan sütunlar
description: Sütunlarla toplama, çıkarma yap; AS ile sonuca yeni bir ad ver.
learned: ["+, -", "AS"]
example:
  caption: Her maçta atılan toplam gol. `toplam_gol` tabloda yok; sorgu onu her satır için hesaplıyor.
  sql: |
    SELECT tarih, ev_sahibi, deplasman, ev_gol + dep_gol AS toplam_gol
    FROM maclar;
exercises:
  - id: "5-1"
    task: "Her maç için **tarihi**, **ev sahibini**, **deplasman takımını** ve **gol farkını** (ev sahibi golü eksi deplasman golü) getir. Gol farkı sütununa `gol_farki` adını ver."
    hint: "`ev_gol - dep_gol AS gol_farki`. Ev sahibi kaybettiyse sonuç eksi çıkar."
    solution: "SELECT tarih, ev_sahibi, deplasman, ev_gol - dep_gol AS gol_farki FROM maclar;"
    ordered: false
  - id: "5-2"
    task: "Toplam golün **10 ya da daha fazla** olduğu maçları getir. Sütunlar: `tarih`, `ev_sahibi`, `deplasman`, `ev_gol`, `dep_gol`."
    hint: "Hesabı `WHERE` içinde de yapabilirsin: `WHERE ev_gol + dep_gol >= 10`."
    solution: "SELECT tarih, ev_sahibi, deplasman, ev_gol, dep_gol FROM maclar WHERE ev_gol + dep_gol >= 10;"
    ordered: false
  - id: "5-3"
    task: "**2019-20** sezonundaki her maç için **ev sahibini**, **deplasman takımını** ve **ikinci yarıda atılan toplam golü** getir. Son sütuna `ikinci_yari_gol` adını ver."
    hint: "İkinci yarı golü = maç sonu golü − ilk yarı golü. İki takım için topla: `(ev_gol + dep_gol) - (ev_gol_iy + dep_gol_iy)`. Sezon koşulu: `WHERE sezon = '2019-20'`."
    solution: "SELECT ev_sahibi, deplasman, (ev_gol + dep_gol) - (ev_gol_iy + dep_gol_iy) AS ikinci_yari_gol FROM maclar WHERE sezon = '2019-20';"
    ordered: false
  - id: "5-4"
    task: "Deplasman takımının **en farklı kazandığı 5 maçı** getir. Sütunlar: `tarih`, `ev_sahibi`, `deplasman`, `ev_gol`, `dep_gol` ve fark (`dep_gol - ev_gol`, adı `fark`). Fark eşitse eski tarihli maç önce gelsin."
    hint: "Takma adı `ORDER BY` içinde kullanabilirsin: `ORDER BY fark DESC, tarih LIMIT 5`."
    solution: "SELECT tarih, ev_sahibi, deplasman, ev_gol, dep_gol, dep_gol - ev_gol AS fark FROM maclar ORDER BY fark DESC, tarih LIMIT 5;"
    ordered: true
---

Bir maçta kaç gol atıldı? Ev sahibi kaç farkla kazandı? `maclar` tablosunda bu sorulara cevap
veren bir sütun yok; yalnızca iki takımın golleri var. Ama cevap o iki sütunda saklı: toplamak ya
da çıkarmak yetiyor. SQL bu hesabı senin yerine, her satır için yapabilir.

## Sütunlarla aritmetik

`SELECT` satırına yalnızca sütun adı değil, bir **ifade (expression)** de yazabilirsin:

```sql
SELECT ev_sahibi, deplasman, ev_gol + dep_gol
FROM maclar;
```

Veri tabanı her satır için `ev_gol + dep_gol` hesabını yapar ve sonucu yeni bir sütun olarak
gösterir. Kullanabileceğin işaretler: `+` toplama, `-` çıkarma, `*` çarpma, `/` bölme.
İşlem sırası matematikteki gibidir; emin değilsen parantez kullan.

Bir uyarı: iki tam sayıyı böldüğünde sonuç da tam sayı olur. `7 / 2` sonucu `3` verir, `3.5`
değil. Ondalıklı sonuç istiyorsan sayılardan birini ondalıklı yaz: `7 / 2.0`.

Hesaba giren değerlerden biri boşsa (NULL) sonuç da boş olur. Bu derste kullandığımız `maclar` sütunlarında boş değer yok
ama `takimlar` tablosunda var: kuruluş yılı boş olan bir takım için `2020 - kurulus_yili` hesabı
da boş çıkar.

## AS: sütuna ad vermek

Hesaplanan sütunun başlığı, ifadenin kendisi olur: `ev_gol + dep_gol`. Daha okunaklı bir ad için
`AS` ile bir **takma ad (alias)** verirsin:

```sql
SELECT ev_sahibi, deplasman, ev_gol + dep_gol AS toplam_gol
FROM maclar;
```

Takma adlar da tablo ve sütun adları gibi boşluksuz ve Türkçe karaktersiz olursa işin kolaylaşır:
`toplam_gol`, `gol_farki`.

## İkinci yarı golleri

Tabloda maç sonu golleri (`ev_gol`, `dep_gol`) ve ilk yarı golleri (`ev_gol_iy`, `dep_gol_iy`) var,
ama ikinci yarı golleri yok. Onları da hesaplayabilirsin: ev sahibinin ikinci yarıda attığı gol
`ev_gol - ev_gol_iy` kadardır. Tabloda olmayan bir bilgiyi var olan sütunlardan türetmek SQL'de
çok sık yapacağın bir iş.

> 9 maçta ilk yarı skoru bilinmiyor; bu maçlarda `ev_gol_iy` ve `dep_gol_iy` boş (NULL).
> Boş bir değerle yapılan hesabın sonucu da boş çıkar. Boş değerleri Ders 10'da ayrıntılı göreceksin.

## Hesabı başka yerlerde kullanmak

Aynı hesabı `WHERE` içinde de yapabilirsin: `WHERE ev_gol + dep_gol >= 10` toplam golü 10 ve
üstü olan maçları getirir. `ORDER BY` içinde ise takma adı doğrudan kullanabilirsin:
`ORDER BY toplam_gol DESC`.

## Biliyor muydun?

Veri setinde en çok gol atılan maç 16 Mayıs 1992'de oynanmış: Fenerbahçe 8, Gaziantepspor 4.
Toplam 12 gol; 12 gole ulaşan başka maç yok. Kendin bul:
`SELECT tarih, ev_sahibi, deplasman, ev_gol + dep_gol AS toplam_gol FROM maclar ORDER BY toplam_gol DESC, tarih LIMIT 3;`
