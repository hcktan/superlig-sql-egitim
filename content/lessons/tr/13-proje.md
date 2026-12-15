---
number: 13
title: "Proje: Seyirci gerçekten 12. adam mı?"
description: Fenerbahçe'nin 62 sezonluk iç saha ve deplasman karnesinden seyircisiz maçlara, öğrendiğin her şeyle tek bir soruyu araştır.
learned: ["substr()", "||"]
example:
  caption: Hikayenin ilk sorgusu. Fenerbahçe'nin tarafsız saha dışındaki maçları, iç saha ve deplasman olarak ikiye ayrılıyor. Metindeki diğer sorguları da buraya yapıştırıp çalıştırabilirsin.
  sql: |
    SELECT CASE WHEN ev_sahibi = 'Fenerbahçe' THEN 'iç saha'
                ELSE 'deplasman' END AS yer,
           COUNT(*) AS mac,
           ROUND(100.0 * SUM(CASE WHEN (ev_sahibi = 'Fenerbahçe' AND ev_gol > dep_gol)
                                    OR (deplasman = 'Fenerbahçe' AND dep_gol > ev_gol)
                                  THEN 1 ELSE 0 END) / COUNT(*), 1) AS galibiyet_yuzdesi
    FROM maclar
    WHERE (ev_sahibi = 'Fenerbahçe' OR deplasman = 'Fenerbahçe')
      AND tarafsiz_saha = 0
    GROUP BY yer;
exercises:
  - id: "13-1"
    task: "**Fenerbahçe**'nin verideki **toplam maç sayısını** ve **kaç farklı sezonda** oynadığını tek satırda getir."
    hint: "Fenerbahçe ev sahibi ya da deplasman olabilir. `COUNT(*)` ve `COUNT(DISTINCT sezon)`."
    solution: |
      SELECT COUNT(*), COUNT(DISTINCT sezon)
      FROM maclar
      WHERE ev_sahibi = 'Fenerbahçe' OR deplasman = 'Fenerbahçe';
    ordered: false
  - id: "13-2"
    task: "Fenerbahçe'nin **iç saha** maçlarında (tarafsız sahalar hariç: `tarafsiz_saha = 0`) kaç **galibiyet**, kaç **beraberlik**, kaç **mağlubiyet** var? Üç sayıyı bu sırayla tek satırda getir."
    hint: "`WHERE ev_sahibi = 'Fenerbahçe' AND tarafsiz_saha = 0`, sonra üç ayrı `SUM(CASE ...)`."
    solution: |
      SELECT SUM(CASE WHEN ev_gol > dep_gol THEN 1 ELSE 0 END),
             SUM(CASE WHEN ev_gol = dep_gol THEN 1 ELSE 0 END),
             SUM(CASE WHEN ev_gol < dep_gol THEN 1 ELSE 0 END)
      FROM maclar
      WHERE ev_sahibi = 'Fenerbahçe' AND tarafsiz_saha = 0;
    ordered: false
  - id: "13-3"
    task: "Fenerbahçe'nin **on yıllara göre deplasman galibiyet yüzdesini** getir (tarafsız sahalar hariç). Sezonun ilk üç karakterine `'0'` ekleyerek on yılı bul (`'1958-59'` → `'1950'`). On yıl ve `ROUND(..., 1)` ile yuvarlanmış yüzde, on yıl sırasıyla."
    hint: "`substr(sezon, 1, 3) || '0' AS on_yil`. Yüzde: `ROUND(100.0 * SUM(CASE WHEN dep_gol > ev_gol THEN 1 ELSE 0 END) / COUNT(*), 1)`."
    solution: |
      SELECT substr(sezon, 1, 3) || '0' AS on_yil,
             ROUND(100.0 * SUM(CASE WHEN dep_gol > ev_gol THEN 1 ELSE 0 END) / COUNT(*), 1)
      FROM maclar
      WHERE deplasman = 'Fenerbahçe' AND tarafsiz_saha = 0
      GROUP BY on_yil
      ORDER BY on_yil;
    ordered: true
  - id: "13-4"
    task: "Bütün **seyircisiz** maçları (`seyircili = 0`) ikiye ayır: **13 Mart 2020 ve sonrası** için `'pandemi'`, öncesi için `'diger'`. Her grup ve maç sayısı."
    hint: "`CASE WHEN tarih >= '2020-03-13' THEN 'pandemi' ELSE 'diger' END AS donem`, sonra `GROUP BY donem`."
    solution: |
      SELECT CASE WHEN tarih >= '2020-03-13' THEN 'pandemi' ELSE 'diger' END AS donem,
             COUNT(*)
      FROM maclar
      WHERE seyircili = 0
      GROUP BY donem;
    ordered: false
  - id: "13-5"
    task: "Fenerbahçe'nin **iç saha** maçlarını (tarafsız sahalar hariç) üç gruba ayır: seyircili maçlar `'seyircili'`, 13 Mart 2020 ve sonrasındaki seyircisiz maçlar `'pandemi'`, diğer seyircisiz maçlar `'diger'`. Her grup için grup adı, **maç sayısı** ve `ROUND(..., 1)` ile yuvarlanmış **galibiyet yüzdesi**."
    hint: "`CASE` sırayla denenir: önce `WHEN seyircili = 1 THEN 'seyircili'`, sonra `WHEN tarih >= '2020-03-13' THEN 'pandemi'`, en sonda `ELSE 'diger'`."
    solution: |
      SELECT CASE WHEN seyircili = 1 THEN 'seyircili'
                  WHEN tarih >= '2020-03-13' THEN 'pandemi'
                  ELSE 'diger' END AS grup,
             COUNT(*),
             ROUND(100.0 * SUM(CASE WHEN ev_gol > dep_gol THEN 1 ELSE 0 END) / COUNT(*), 1)
      FROM maclar
      WHERE ev_sahibi = 'Fenerbahçe' AND tarafsiz_saha = 0
      GROUP BY grup;
    ordered: false
  - id: "13-6"
    task: "Bütün lig için **2019-20 sezonunu** ikiye böl: 13 Mart 2020'den önceki maçlar `'once'`, sonrakiler `'sonra'`. Her dönem için dönem adı, maç sayısı, **ev sahibi galibiyet yüzdesi** ve **deplasman galibiyet yüzdesi** (ikisi de `ROUND(..., 1)`)."
    hint: "`WHERE sezon = '2019-20'`, dönem için `CASE WHEN tarih >= '2020-03-13' ...`. İki yüzde için iki ayrı `ROUND(100.0 * SUM(CASE ...) / COUNT(*), 1)`."
    solution: |
      SELECT CASE WHEN tarih >= '2020-03-13' THEN 'sonra' ELSE 'once' END AS donem,
             COUNT(*),
             ROUND(100.0 * SUM(CASE WHEN ev_gol > dep_gol THEN 1 ELSE 0 END) / COUNT(*), 1),
             ROUND(100.0 * SUM(CASE WHEN ev_gol < dep_gol THEN 1 ELSE 0 END) / COUNT(*), 1)
      FROM maclar
      WHERE sezon = '2019-20'
      GROUP BY donem;
    ordered: false
---

Futbolda seyirciye "12. adam" denir: tribünün takımı ileri ittiği, rakibi sindirdiği
düşünülür. İç saha avantajı gerçekten var mı? Varsa, seyirci olmadığında kaybolur mu?

Bu bölümde yeni bir SQL konusu yok. Şimdiye kadar öğrendiklerinle bu soruyu adım adım
araştıracaksın. Hikayeyi Fenerbahçe üzerinden kuracağız, çünkü verideki 62 sezonun
hepsinde ligde. Her adımın sorgusu metinde var; editöre yapıştırıp kendin çalıştır.

Bir kural koyalım: **hikaye veriye uyar, veri hikayeye değil.** Sorgu ne derse onu yazacağız.

## 1. Malzeme: 2.044 maç

Önce elimizde ne olduğunu sayalım:

```sql
SELECT COUNT(*), COUNT(DISTINCT sezon)
FROM maclar
WHERE ev_sahibi = 'Fenerbahçe' OR deplasman = 'Fenerbahçe';
```

2.044 maç, 62 sezon. Ama bunların 27'si **tarafsız sahada** (`tarafsiz_saha = 1`)
oynanmış. Orada "ev sahibi" yalnızca kâğıt üzerinde ev sahibi; tribün kimin olduğu belli
değil. İç saha avantajını ölçerken bu maçları dışarıda bırakacağız. Geriye 1.011 iç saha
ve 1.006 deplasman maçı kalıyor.

## 2. Evde ve deplasmanda Fenerbahçe

Yukarıdaki örnek sorgu, iki karneyi yan yana koyuyor. Ayrıntısı şöyle:

| | Maç | Galibiyet | Beraberlik | Mağlubiyet | Attığı (maç başı) | Yediği (maç başı) |
|---|---|---|---|---|---|---|
| İç saha | 1.011 | 707 (%69,9) | 214 (%21,2) | 90 (%8,9) | 2,13 | 0,77 |
| Deplasman | 1.006 | 434 (%43,1) | 320 (%31,8) | 252 (%25,0) | 1,40 | 0,99 |

Fark büyük: Fenerbahçe evinde her 10 maçın yaklaşık 7'sini, deplasmanda 4'ünü kazanmış.
Evde mağlubiyet oranı deplasmandakinin üçte biri kadar.

Bu yalnızca Fenerbahçe'ye özgü mü? Aynı hesabı bütün lig için yap:

```sql
SELECT ROUND(100.0 * SUM(CASE WHEN ev_gol > dep_gol THEN 1 ELSE 0 END) / COUNT(*), 1) AS ev,
       ROUND(100.0 * SUM(CASE WHEN ev_gol < dep_gol THEN 1 ELSE 0 END) / COUNT(*), 1) AS deplasman
FROM maclar
WHERE tarafsiz_saha = 0;
```

Ligin tamamında ev sahibi maçların %49,0'ını, deplasman takımı %22,8'ini kazanmış.
İç saha avantajı tek bir kulübün değil, ligin genel bir özelliği.

## 3. Zaman içinde

Avantaj hep aynı mıydı? Maçları on yıllara böl (Alıştırma 13-3). Bunun için iki küçük
araç lazım: `substr(sezon, 1, 3)` metnin ilk üç karakterini alır (`'1987-88'` → `'198'`),
`||` iki metni birleştirir (`'198' || '0'` → `'1980'`). Fenerbahçe'nin iç saha
galibiyet yüzdesi 1960'lardan beri her on yılda %65'in üzerinde kalmış (en düşük 1980'lerde
%65,5, en yüksek 2000'lerde %78,3). Deplasman yüzdesi ise çok daha oynak: 1970'lerde %29,3,
1990'larda %54,7. 1950'ler sütununda yalnızca 1958-59 sezonu var, onu fazla ciddiye alma.

Buraya kadar iç saha avantajının **var olduğunu** gördük. Ama bu, avantajın **seyirciden**
geldiğini kanıtlamaz. Takım kendi sahasını tanır, yolculuk yapmaz, hakem de etkilenebilir.
Seyircinin payını ayırmak için seyircinin **olmadığı** maçlara bakmamız lazım.

## 4. Seyircisiz maçlar: iki ayrı hikaye

Verideki seyircisiz maçlar (`seyircili = 0`) 245 tane. Ama hepsi aynı nedenle seyircisiz
değil. Tarihe göre bak (Alıştırma 13-4):

- **82 maç 13 Mart 2020 ve sonrasında.** Bu tarihten sonra 2019-20 sezonunun bütün maçları
  seyircisiz; öncesindeki 224 maçın hepsi seyircili. Türkiye'de 12 Mart 2020'de, COVID-19
  salgını nedeniyle maçların seyircisiz oynanacağı açıklanmıştı
  ([2019-20 Süper Lig, Vikipedi](https://tr.wikipedia.org/wiki/2019-20_S%C3%BCper_Lig)).
- **163 maç bundan önce**, 1986-87 ile 2017-18 arasında 21 farklı sezona dağılmış.
  Veri bu maçların **neden** seyircisiz olduğunu söylemiyor. Bunları tek tek
  incelemeden hepsine aynı etiketi yapıştırmayalım; biz onlara "diğer" diyeceğiz.

İki grubu ayırmak önemli. Pandemide **bütün** takımlar aynı anda seyircisiz oynadı.
"Diğer" maçlarda ise seyircisiz oynayan takımı başka nedenler seçmiş olabilir; bu da
karşılaştırmayı bulandırabilir.

## 5. Fenerbahçe boş tribün önünde

Fenerbahçe'nin iç saha maçlarını üç gruba ayır (Alıştırma 13-5):

| Grup | Maç | Galibiyet | Galibiyet yüzdesi |
|---|---|---|---|
| Seyircili | 987 | 691 | %70,0 |
| Diğer seyircisiz | 19 | 12 | %63,2 |
| Pandemi | 5 | 4 | %80,0 |

Önce şu sütuna bak: **Maç**. 987 maçlık bir yüzdeyi 5 maçlık bir yüzdeyle karşılaştırmak
yanıltıcıdır. Pandemide tek bir maçın sonucu değişse yüzde 20 puan oynar.
Rakamlar seyircisiz maçlarda iç saha avantajının **kaybolduğunu göstermiyor**;
ama küçük örnekler yüzünden bir şeyi kanıtladığı da söylenemez.

Deplasmanda ise pandemi dönemi Fenerbahçe için kötü geçmiş: 4 maçta 0 galibiyet,
1 beraberlik, 3 mağlubiyet. Yine yalnızca 4 maç.

## 6. Bütün lig, aynı sezon

Tek takımın birkaç maçı yetmiyorsa, bütün ligin pandemi dönemine bakalım. En adil
karşılaştırma, **aynı sezonun** iki yarısı: aynı takımlar, aynı kadrolar (Alıştırma 13-6).

| 2019-20 | Maç | Ev sahibi kazandı | Deplasman kazandı |
|---|---|---|---|
| 13 Mart'tan önce (seyircili) | 224 | %41,5 | %30,4 |
| 13 Mart ve sonrası (seyircisiz) | 82 | %50,0 | %26,8 |

Beklenenin tersi: tribünler boşken ev sahibi takımlar **daha az değil, daha çok** kazanmış.
Ama 82 maç hâlâ küçük bir sayı ve sezonun ilk ve son haftaları başka yönlerden de
farklı olabilir. Bu fark seyirciyle ilgili olmayabilir.

62 sezonun genel tablosu da aynı yönde. Tarafsız sahalar hariç:

| Maçlar | Maç | Ev sahibi kazandı | Deplasman kazandı |
|---|---|---|---|
| Seyircili | 17.414 | %49,0 | %22,7 |
| Diğer seyircisiz | 155 | %49,0 | %25,8 |
| Pandemi | 82 | %50,0 | %26,8 |

## 7. Sonuç

Bu veri bize şunu söylüyor:

1. **İç saha avantajı gerçek ve büyük.** Fenerbahçe evinde %69,9, deplasmanda %43,1
   kazanmış; bütün ligde ev sahibi %49,0, deplasman takımı %22,8 kazanmış.
2. **Seyircisiz maçlarda bu avantaj kaybolmamış.** Bütün ligde ev sahibinin galibiyet
   yüzdesi seyircisiz maçlarda da %49–50. Fenerbahçe'nin evindeki "diğer" seyircisiz
   maçlarda %70,0'dan %63,2'ye inmiş, ama bu yalnızca 19 maç; pandemideki 5 maçta %80,0.
3. **Seyircisiz maç sayısı az.** 237 maçla (tarafsız sahalar hariç) kesin bir hüküm
   vermek zor; sonuç "seyirci önemsiz" değil, "bu veriyle seyircinin etkisini ayıramıyoruz".

Yani bu veriye göre 12. adam olmadan da ev sahibi ev sahibi. Avantajın kaynağı tribün
değilse ne? Saha alışkanlığı mı, yolculuk mu, hakem mi? Bu sorular bu verinin ötesinde.

Bir veri analistinin en önemli alışkanlığı tam da bu: sonucu söylerken **neyi
bilmediğini** de söylemek.

## Biliyor muydun?

Fenerbahçe'nin pandemi döneminde evinde oynadığı 5 maçın tek yenilgisi 12 Temmuz 2020'de
Sivasspor'a karşı geldi: 1-2.
