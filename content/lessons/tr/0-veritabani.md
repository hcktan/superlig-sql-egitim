---
number: 0
title: Veri tabanı nedir?
description: Tablo, satır ve sütun nedir; ilk sorgunu çalıştır.
learned: ["Tablo, satır, sütun", "Sorgu"]
example:
  caption: Bu senin ilk sorgun. Çalıştır'a bas ve `takimlar` tablosunun tamamını gör.
  sql: |
    SELECT * FROM takimlar;
exercises:
  - id: "0-1"
    task: "Editördeki sorgu hazır. **Çalıştır ve kontrol et** düğmesine bas ve `takimlar` tablosundaki bütün takımları gör."
    hint: "Hiçbir şeyi değiştirmen gerekmiyor. Sorguyu olduğu gibi çalıştırman yeterli."
    solution: "SELECT * FROM takimlar;"
    ordered: false
    starter: "SELECT * FROM takimlar;"
  - id: "0-2"
    task: "Şimdi aynı sorguyu **`maclar`** tablosu için yaz: bütün maçları getir."
    hint: "Örnekteki sorguda yalnızca tablo adını değiştir: `takimlar` yerine `maclar`."
    solution: "SELECT * FROM maclar;"
    ordered: false
    starter: "SELECT * FROM takimlar;"
---

1959'dan 2020'ye kadar Süper Lig'de oynanan her maçın skorunu bir yere yazmak istesen nereye
yazardın? Muhtemelen bir hesap tablosuna: her maça bir satır, tarih, takımlar ve goller için de
birer sütun. Veri tabanı tam olarak bunu yapar, yalnızca çok daha büyük ölçekte ve çok daha hızlı.

## Tablo, satır, sütun

Bir **veri tabanı (database)**, düzenli bilgilerin tutulduğu bir yerdir. Bilgiler
**tablolarda (table)** durur. Bu sitede iki tablo var:

- `maclar`: Süper Lig'de oynanmış maçlar.
- `takimlar`: bu maçlarda oynamış takımlar.

Her tablo **satırlardan (row)** ve **sütunlardan (column)** oluşur:

- Bir **satır** tek bir kayıttır. `maclar` tablosunda her satır bir maçtır.
- Bir **sütun** o kaydın bir özelliğidir: maçın tarihi, ev sahibi takım, atılan goller gibi.
  Her sütunun bir adı vardır, örneğin `tarih` ya da `ev_sahibi`.

Hangi tabloların ve sütunların olduğunu sayfadaki **Tablolar** panelinden her zaman görebilirsin.

## SQL ve sorgu

Veri tabanıyla **SQL** adlı bir dille konuşuruz. Veri tabanına sorduğun her soruya
**sorgu (query)** denir. Sorgunu yazar, çalıştırırsın; veri tabanı da sana bir sonuç tablosu
gönderir.

İlk sorgun şu:

```sql
SELECT * FROM takimlar;
```

Bunu şimdilik "`takimlar` tablosundaki her şeyi getir" diye oku. `SELECT` "getir" demek,
`*` "bütün sütunlar" demek, `FROM takimlar` ise "`takimlar` tablosundan" demek. Bir sonraki
derste her parçayı ayrıntılı göreceğiz.

Aşağıdaki örneği çalıştır. Sonuçta her takım bir satır olarak gelecek: adı, şehri, kuruluş yılı
ve renkleri. Bazı hücrelerin boş olduğunu göreceksin. Bu bilgiyi kaynağımızda bulamadık;
veri tabanında boş değere **NULL** denir.

## Alıştırmalar nasıl çalışır?

Her dersin sonunda alıştırmalar var. Sorgunu editöre yaz ve **Çalıştır ve kontrol et**
düğmesine bas: sonucu görür, doğru olup olmadığını öğrenirsin. Kontrol, yazdığın metne değil sorgunun
**sonucuna** bakar: aynı sonucu veren farklı bir sorgu da doğru sayılır. Takılırsan ipucuna bak.

## Biliyor muydun?

`maclar` tablosunda **17.898** maç var, `takimlar` tablosunda **72** takım. Yani bu veri setindeki
62 sezonda ligde 72 farklı takım adı yer almış. `maclar` tablosunu çalıştırdığında sayfa yalnızca ilk
200 satırı gösterir; toplam satır sayısını sonucun altında görebilirsin.
