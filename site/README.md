# site/ — Süper Lig ile SQL Öğren (prototip)

Astro ile üretilen statik site. SQL sorguları tarayıcıda sql.js (SQLite WASM) ile çalışır;
editör CodeMirror 6, ilerleme `localStorage`'da tutulur. Sunucu tarafı kod yoktur.

## Çalıştırma

Node 22.6 veya üstü gerekir (geliştirildiği sürüm: Node 26, npm 11).

```bash
cd site
npm install
npm run dev          # http://localhost:4321  → /tr/dersler/1-select/
```

Astro 7'de `astro dev` arka planda çalışır ve terminali hemen bırakır.
Durdurmak için `npx astro dev stop`, kayıtlar için `npx astro dev logs`.

```bash
npm run build        # statik çıktı: site/dist/
npm run preview      # dist/ klasörünü yerelde sunar
npm test             # cevap kontrolü ve hata mesajı testleri (node:test)
npm run sample-db    # örnek veri tabanlarını yeniden üretir
```

`dist/` herhangi bir statik barındırmaya olduğu gibi konabilir. Site bir alt klasörde
yayınlanacaksa `astro.config.mjs` içinde `base` ayarlayın; tüm bağlantılar ona uyar.

## Adresler

| Adres | Sayfa |
|---|---|
| `/` | Tarayıcı diline göre `/tr/` ya da `/en/` adresine yönlendirir (varsayılan Türkçe) |
| `/tr/`, `/en/` | Ders listesi |
| `/tr/dersler/<slug>/`, `/en/lessons/<slug>/` | Ders sayfası |

## Klasör yapısı

```
site/
├── astro.config.mjs
├── package.json
├── public/
│   └── db/
│       ├── superlig_tr.db        ← ŞU AN ÖRNEK VERİ (18 maç)
│       └── superlig_en.db        ← ŞU AN ÖRNEK VERİ (18 maç)
├── scripts/
│   └── make-sample-db.mjs        örnek veri tabanı üretici
├── tests/
│   └── check.test.ts
└── src/
    ├── content.config.ts         içerik şeması (ders ön bilgisi, alıştırmalar) + içerik klasörü yolu
    ├── content/
    │   ├── curriculum.json       13 dersin numarası, slug'ı, TR/EN başlığı
    │   └── lessons/
    │       ├── tr/1-select.md    ders metni + örnek sorgu + alıştırmalar (Türkçe şema)
    │       └── en/1-select.md    aynı ders, İngilizce şema
    ├── i18n/ui.ts                TÜM arayüz metinleri (TR + EN) ve adres yardımcıları
    ├── layouts/Base.astro        üst çubuk, dil düğmesi, ders listesi, sayfa altı
    ├── components/
    │   ├── LessonPage.astro      ders sayfası düzeni
    │   ├── HomePage.astro        dil ana sayfası (ders listesi)
    │   ├── LessonNav.astro       yan menüdeki 13 ders
    │   ├── SchemaPanel.astro     tablo/sütun paneli (veri tabanından canlı okunur)
    │   ├── SqlRunner.astro       çalıştırılabilir örnek sorgu
    │   └── Exercise.astro        alıştırma kartı
    ├── lib/                      derleme zamanı yardımcıları (ders listesi, küçük Markdown)
    ├── pages/                    adresler (tr/dersler/[slug], en/lessons/[slug], …)
    ├── scripts/                  tarayıcıda çalışan kod
    │   ├── engine.ts             sql.js yükleme, sorgu çalıştırma, şema okuma
    │   ├── check.ts              cevap kontrolü (sonuç karşılaştırma)
    │   ├── errors.ts             SQLite hatalarını anlaşılır metne çevirme
    │   ├── progress.ts           localStorage ilerleme ve taslaklar
    │   ├── lesson.ts             ders sayfasını ayağa kaldıran kod
    │   └── nav.ts                menü ve tamamlanan ders işaretleri
    └── styles/global.css
```

## Gerçek veri tabanına geçiş

Site, veri tabanını her zaman `public/db/superlig_tr.db` ve `public/db/superlig_en.db`
adreslerinden okur. Gerçek dosyalar hazır olunca:

```bash
cp ../data/build/superlig_tr.db ../data/build/superlig_en.db public/db/
```

Başka bir değişiklik gerekmez:

- Şema paneli tabloları ve sütunları veri tabanından okur.
- Editördeki otomatik tamamlama da tablo ve sütun adlarını veri tabanından alır.
- Sarı "Örnek veri" uyarısı yalnızca veri tabanında `_ornek` tablosu varsa görünür.
  Gerçek veri tabanında bu tablo yoktur, uyarı kendiliğinden kaybolur.
- `_` ile başlayan tablolar şema panelinde gösterilmez (iç kullanım için).

Bu geçiş 15 Aralık 2026'da `data/build/` altındaki dosyalarla denendi (17.898 maç,
72 takım): şema birebir uyuyor, Ders 1'in alıştırmaları doğru çalışıyor, uyarı kayboluyor.
Dosyalar sonra örnek veriyle geri değiştirildi; geçişi proje yöneticisi yapacak.

Gerçek veri tabanı yaklaşık 1,1 MB (gzip ile 280 KB). Sayfa açılışında bir kez indirilir.

## Yeni ders eklemek

1. `src/content/lessons/tr/<slug>.md` dosyasını oluşturun. `<slug>`, `curriculum.json`
   içindeki slug ile aynı olmalı (ör. `2-where-sayi`). Ön bilgi alanları:

   ```yaml
   ---
   number: 2                      # curriculum.json'daki numara
   title: Sayılarla filtrelemek
   description: Tek cümlelik özet (isteğe bağlı).
   example:
     caption: Örnek sorgunun açıklaması (isteğe bağlı).
     sql: |
       SELECT ev_sahibi, deplasman, ev_gol FROM maclar WHERE ev_gol >= 5;
   exercises:
     - id: "2-1"                  # DİL BAĞIMSIZ kimlik; EN dosyasında da aynı olmalı
       task: "`ev_gol` değeri 5 veya daha fazla olan maçları getir."   # `kod` ve **kalın** desteklenir
       hint: "WHERE ile karşılaştırma kullan."
       solution: "SELECT * FROM maclar WHERE ev_gol >= 5;"
       ordered: false             # true ise satır sırası da kontrol edilir (ORDER BY derslerinde)
       starter: ""                # editörde hazır başlangıç metni (isteğe bağlı)
   ---
   Ders metni (Markdown)...
   ```

2. Aynı dersin İngilizcesini `src/content/lessons/en/<slug>.md` olarak ekleyin. Bu bir
   uyarlamadır: İngilizce şema adlarını (`matches`, `home_team`, …) kullanır, ama
   alıştırma `id`'leri aynı kalır.
3. Ders, o dilde dosyası olduğu anda menüde aktif olur. Başka bir şey eklemeye gerek yok.

Ders metinleri ileride kökteki `content/` klasörüne taşınacaksa `lessons/` ve
`curriculum.json` oraya taşınır ve `src/content.config.ts` içindeki `CONTENT_DIR`
satırı `'../content'` yapılır.

### Cevap kontrolü nasıl çalışır

Kullanıcının sorgusu ile `solution` sorgusu aynı veri tabanında çalıştırılır ve **sonuçları**
karşılaştırılır (`src/scripts/check.ts`):

- Sütun **adları** karşılaştırılmaz (takma ad kullanan da doğru sayılır). Sütun **sayısı**
  ve **sırası** karşılaştırılır.
- `ordered: false` ise satırlar sıralanıp karşılaştırılır; `true` ise sıra da aynı olmalı.
- Sayılar normalleştirilir (`3` ile `3.0` aynı); `NULL`, `'NULL'` metniyle aynı sayılmaz.
- Yanlış cevapta neyin farklı olduğu söylenir: sütun sayısı, satır sayısı, değerler ya da sıra.
- Birden çok ifade yazılırsa son ifadenin sonucu kullanılır.

Veri tabanı `PRAGMA query_only = ON` ile açılır: `DROP`, `DELETE` gibi sorgular hata verir
ve veriyi değiştiremez.

## Sayfa yükü (Ders 1, `npm run build`, 15 Aralık 2026)

| Dosya | Ham | gzip |
|---|---:|---:|
| HTML | 15 KB | 4,6 KB |
| CSS | 12 KB | 3,5 KB |
| JS (CodeMirror + lang-sql + sql.js yükleyici + site kodu) | 484 KB | 156 KB |
| **sql.js wasm** (`sql-wasm-browser.wasm`) | **672 KB** | **329 KB** |
| Veri tabanı, örnek | 20 KB | – |
| Veri tabanı, gerçek | 1,1 MB | 274 KB |
| **Toplam (gerçek veriyle)** | **≈ 2,3 MB** | **≈ 770 KB** |

Ana sayfalar (`/tr/`, `/en/`) wasm ve CodeMirror yüklemez (yalnızca ~1 KB JS).
gzip oranları barındırmanın sıkıştırma yapmasına bağlıdır. `.wasm` ve `.db` için de
sıkıştırma açık olmalı.
