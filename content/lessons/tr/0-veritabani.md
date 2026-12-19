---
number: 0
title: Veri tabanı nedir?
description: Veri, tablo, satır, sütun, veri tabanı ve SQL nedir; ilk sorgunu çalıştır.
learned: ["Veri tabanı", "Tablo, satır, sütun", "SQL ve sorgu", "Sonuç tablosu"]
example:
  caption: Bu senin ilk sorgun. Çalıştır'a bas ve `takimlar` tablosunun tamamını gör. Sonucun üstünde kaç satır geldiği yazar.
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
    task: "Şimdi aynı sorguyu **`maclar`** tablosu için çalıştır: editördeki sorguda yalnızca tablo adını değiştir ve bütün maçları getir."
    hint: "`takimlar` kelimesini sil, yerine `maclar` yaz: `SELECT * FROM maclar;`"
    solution: "SELECT * FROM maclar;"
    ordered: false
    starter: "SELECT * FROM takimlar;"
---

## Bu derste ne öğreneceksin?

- **Veri**, **tablo**, **satır** ve **sütun** ne demek.
- **Veri tabanı** nedir ve bir hesap tablosundan farkı ne.
- **SQL** nedir, **sorgu** ne demek.
- Bu sitedeki iki tablo hangileri.
- İlk sorgunu nasıl yazar, çalıştırır ve sonucunu okursun.

Hiçbir şey bilmediğini varsayarak başlıyoruz. Acele etme; buradaki kavramlar bütün derslerin
temeli.

## Veri

**Veri (data)**, kaydedilmiş bilgi parçasıdır. "21 Şubat 1959'da Fenerbahçe, MKE Ankaragücü'nü
3-1 yendi" cümlesinde birkaç veri var: bir tarih, iki takım adı, iki gol sayısı. Bir maçı
anlatmak için hep aynı bilgilere ihtiyaç duyarız. Bu yüzden onları düzenli biçimde yazmak işimizi
kolaylaştırır.

## Tablo

Maçları düzenli yazmanın en doğal yolu bir **tablo (table)**: tıpkı bir hesap tablosu ya da
gazetedeki fikstür listesi gibi. Her maç için bir satır açarsın, her bilgi için de bir sütun.

| tarih | ev_sahibi | deplasman | ev_gol | dep_gol |
|---|---|---|---|---|
| 1959-02-21 | Gençlerbirliği | Adalet | 1 | 1 |
| 1959-02-21 | Fenerbahçe | MKE Ankaragücü | 3 | 1 |

Bu iki satır, bu sitedeki `maclar` tablosundan alındı (tablonun bütün sütunları değil, beşi).

## Satır ve sütun

- Bir **satır (row)** tek bir kayıttır. `maclar` tablosunda her satır bir maçtır.
- Bir **sütun (column)** her kaydın aynı özelliğidir: tarih, ev sahibi, goller. Her sütunun bir
  **adı** vardır, örneğin `ev_sahibi` ya da `ev_gol`. Sorgu yazarken sütunlara bu adlarla
  seslenirsin. Adlarda Türkçe karakter ve boşluk yok, kelimeler alt çizgiyle ayrılmış.

Bir sütundaki bütün değerler aynı **türdendir (type)**:

- **Sayı**: `ev_gol` sütununda 0, 1, 3 gibi tam sayılar var.
- **Metin**: `ev_sahibi` sütununda "Fenerbahçe" gibi takım adları var.
- **Tarih**: `tarih` sütununda maçın günü var. Bu veri tabanında tarihler yıl-ay-gün sırasıyla,
  metin olarak yazılır: `1959-02-21`.

Bazen bir hücre boştur, çünkü o bilgi elimizde yoktur. Veri tabanında boş değere **NULL** denir.
Örneğin `takimlar` tablosunda çoğu takımın renkleri boş.

## Veri tabanı

Bir **veri tabanı (database)**, birbiriyle ilgili tabloların bir arada tutulduğu yerdir. Bir
hesap tablosu dosyasındaki sekmeleri düşün: her sekme bir tablo. Ama veri tabanı birkaç önemli
noktada farklıdır:

- **Büyüklük**: milyonlarca satırı da rahatça taşır ve içinde hızla arama yapar.
- **Tutarlılık**: her sütunun türü bellidir; sayı sütununa yanlışlıkla bir kelime yazılmaz.
- **Soru sorma**: aynı veriye birçok kişi ve program aynı anda soru sorabilir. Veriyi kaydırarak
  aramazsın; ne istediğini söylersin, veri tabanı bulur.

## SQL ve sorgu

**SQL**, veri tabanına soru sorma dilidir. Veri tabanına yazdığın her soruya **sorgu (query)**
denir. SQL'in güzel yanı şu: **ne istediğini** söylersin, **nasıl bulunacağını** veri tabanı
halleder. Hangi satırlara hangi sırayla bakılacağını sen düşünmezsin.

Bir sorguyu çalıştırdığında veri tabanı sana bir **sonuç tablosu (result)** gönderir. Sonuç da
satır ve sütunlardan oluşur, yani yine bir tablodur.

## Bu sitenin tabloları

Bu sitedeki veri tabanında iki tablo var:

- `maclar`: 1958-59'dan 2019-20'ye kadar Süper Lig'de oynanan 17.898 maç.
- `takimlar`: bu maçlarda yer alan 72 takım; adı, şehri, kuruluş yılı ve renkleri.

Sayfadaki **Tablolar** panelinde her tablonun sütun adlarını, türlerini ve kaç satır olduğunu
görebilirsin. Türler İngilizce yazılır: `integer` tam sayı, `text` metin demek (tarihler de
`text`). Sorgu yazarken bir sütunun adını unutursan oraya bak.

## İlk sorgun

Aşağıdaki örnek editörde şu sorgu yazılı:

```sql
SELECT * FROM takimlar;
```

Şimdilik "`takimlar` tablosundaki her şeyi getir" diye okuyabilirsin. Kelimelerin tek tek ne
yaptığını bir sonraki derste göreceğiz.

**Çalıştır** düğmesine bas. Editörün altında sonuç tablosu belirecek: her takım bir satır, adı,
şehri, kuruluş yılı ve renkleri sütunlarda. Sonucun hemen üstünde kaç satır geldiği yazar; burada
72 satır, yani 72 takım. Çok satırlı sonuçlarda sayfa yalnızca ilk 200 satırı gösterir ve toplamı
ayrıca yazar.

Sorguyu değiştirip yeniden çalıştırmaktan çekinme. Bir şeyi bozamazsın: veri tabanı her sayfa
açılışında baştan yüklenir.

## Alıştırmalar

Her dersin sonunda alıştırmalar var. Sorgunu editöre yaz ve **Çalıştır ve kontrol et**
düğmesine bas: sonucu görür, doğru olup olmadığını öğrenirsin. Kontrol, yazdığın metne değil
sorgunun **sonucuna** bakar. Takılırsan ipucuna bak.

## Biliyor muydun?

`maclar` tablosundaki ilk maçlar 21 Şubat 1959'da oynanmış: o gün 1. haftanın altı maçı var.
Yukarıdaki tablodaki iki satır da o günden. 0-2 alıştırmasında `maclar` tablosunu açtığında ilk
satırlarda bunları göreceksin.
