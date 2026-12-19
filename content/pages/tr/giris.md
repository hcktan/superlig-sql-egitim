---
title: Süper Lig maçlarıyla SQL öğren
---

## SQL nedir, ne işe yarar?

Bugün neredeyse her kurum bilgisini bir veri tabanında tutar: bir banka hesap hareketlerini, bir
online mağaza siparişlerini, bir hastane randevularını, bir kulüp de maç ve oyuncu
istatistiklerini. Bu bilgiden bir cevap çıkarmak gerektiğinde kullanılan ortak dil SQL'dir.
"Geçen ay en çok satan ürün hangisi?", "Hangi şehirden kaç müşterimiz var?", "Takımımız
deplasmanda mı daha çok kaybediyor?" gibi soruları birkaç satırlık SQL ile cevaplarsın.

SQL'i yalnızca yazılımcılar kullanmaz. Veri analistleri, pazarlamacılar, ürün yöneticileri,
araştırmacılar ve gazeteciler de her gün kullanır. Öğrenmesi şaşırtıcı derecede kolaydır, çünkü
SQL'de verinin nasıl bulunacağını değil, ne istediğini yazarsın.

## Bu sitede ne öğreneceksin?

Dersler sıfırdan başlar; daha önce hiç kod yazmamış olman sorun değil. Her ders bir öncekinin
üzerine tek bir yeni şey koyar. Sırayla şunları öğreneceksin:

- bir tablodan istediğin sütunları ve satırları seçmeyi,
- sonuçları sıralamayı, yeni sütunlar hesaplamayı,
- toplam, ortalama gibi özetler çıkarmayı ve verileri gruplamayı,
- iki tabloyu birleştirmeyi, tarihlerle çalışmayı, uzun soruları adım adım çözmeyi.

Sonunda bir proje dersi seni bekliyor: Fenerbahçe'nin maçları üzerinden "Seyirci gerçekten 12.
adam mı?" sorusunu kendi sorgularınla cevaplayacaksın. Bu noktaya geldiğinde, gerçek bir veri
setine kendi sorularını sorup cevabını bulabilir hale geleceksin.

## Site nasıl çalışır?

Hiçbir şey kurman gerekmiyor. Gerçek bir veri tabanı tarayıcının içinde çalışır; yazdığın her
sorgu gerçek veri üzerinde, anında çalışır.

Her derste önce kısa bir anlatım, sonra çalıştırıp değiştirebileceğin bir örnek sorgu, en sonda
da alıştırmalar var. Alıştırmalarda sorgunu yazar ve kontrol edersin. Kontrol yazdığın metne
değil, sorgunun sonucuna bakar: aynı sonucu veren farklı bir sorgu da doğru sayılır. Takılırsan
ipucuna bakabilir ya da çözümü açabilirsin. Çözdüğün alıştırmalar bu tarayıcıda saklanır;
sayfayı kapatıp döndüğünde kaldığın yerden devam edersin.

## Veri: 62 sezonluk Süper Lig

Bütün dersler aynı veri setini kullanır: 1958-59 sezonundan 2019-20 sezonuna kadar Süper Lig'de
oynanan **17.898 maç** ve bu maçlarda yer alan **72 takım**. İlk maç 21 Şubat 1959'da, son maç
26 Temmuz 2020'de oynanmış; aradaki maçlarda toplam **44.449 gol** atılmış. Her maçın tarihi,
sezonu, haftası, takımları, maç sonu ve ilk yarı skoru, kırmızı kartları ve seyircili oynanıp
oynanmadığı kayıtlı. Bu sitedeki her futbol bilgisi bu veriden bir sorguyla çıkarıldı; sen de
aynı sorguları yazabileceksin.

## Nereden başlamalı?

Veri tabanı, tablo ya da sorgu kelimeleri sana yabancıysa hiç dert etme: **Ders 0** tam bunun
için var. Oradan başla, ilk sorgunu birkaç dakika içinde çalıştırmış olacaksın.
