# Ders yazım kılavuzu

Bütün dersler aynı sesle yazılır. İki ayrı oturum yazıyor; bu kılavuz ortak noktadır.

## Dosyalar

- Ders: `content/lessons/tr/<slug>.md`. Slug ve başlık `content/curriculum.json` ile aynı. `curriculum.json`'u değiştirmeyin; değişiklik gerekirse rapora yazın.
- Biçim: mevcut `content/lessons/tr/1-select.md` dosyasındaki ön bilgi (frontmatter) şeması: `number`, `title`, `description`, `example {sql, caption}`, `exercises [{id, task, hint, solution, ordered, starter}]`. Şema `site/src/content.config.ts` içinde.
- `learned: [...]`: o derste ilk kez öğretilen SQL öğeleri ve en fazla 1–2 kavram (en fazla ~7 öğe). Ders sonundaki "Yeni öğrendiklerin" kutusunda görünür. TR ve EN listeleri aynı öğeleri aynı sırada içerir.
- Alıştırma `id`: `"<ders>-<sıra>"` (ör. `"7-2"`). İngilizce sürüm aynı id'leri kullanacak.
- İngilizce dosyaları bu aşamada yazmayın (ayrı aşama).

## Ses ve ton

- Okura "sen" diye hitap edilir, sıcak ama ciddi. Kısa cümleler.
- Her ders bir futbol sorusuyla açılır, SQL konusu o soruyu çözmek için tanıtılır.
- Anlatım 300–500 kelime (proje bölümü daha uzun olabilir). 1 örnek sorgu, 3–5 alıştırma, kolaydan zora.
- Teknik terimin Türkçesi + ilk geçişte İngilizcesi: "satır (row)". SQL anahtar kelimeleri büyük harf.
- Her dersin sonunda kısa bir "Biliyor muydun?" notu: bir sorgu sonucundan çıkan futbol bilgisi.

## Doğruluk kuralları

- Futbol hakkında hiçbir şey ezberden yazılmaz. Metindeki her sayı/iddia bir sorgunun sonucudur; bu sorguları rapora ekleyin.
- Her alıştırmanın `solution` sorgusunu gerçek veri tabanında çalıştırın: `site/public/db/superlig_tr.db` (ör. `python3 -c` ile sqlite3). Boş sonuç dönen ya da 0 satırlık alıştırma olmasın.
- Sonucu sıra önemliyse `ordered: true`. `ORDER BY` içeren çözümlerde aynı değerde eşitlik (tie) varsa sıralamayı tekil hale getirin (ikinci sütun ekleyin), yoksa doğru cevap yanlış sayılabilir.
- Sitede ancak önceki derslerde öğretilmiş SQL kullanılır (ör. Ders 3'te `GROUP BY` yok).

## Veri hakkında bilinmesi gerekenler

- 62 sezon: 1958-59 ile 2019-20. 1958-59 eksik (114 maç). 2020-21 ve sonrası yok.
- 72 takım. `takimlar.renkler` 72 takımın 60'ında boş (NULL); `sehir` ve `kurulus_yili` birkaç takımda boş.
- 9 maçta ilk yarı golleri bilinmiyor (NULL): ham veride ilk yarı golü maç sonundan fazlaydı.
- `seyircili = 0`: 245 maç. 82'si 13 Mart 2020 ve sonrası (pandemi, kaynak: Vikipedi 2019-20 Süper Lig). Kalan 163 maç 1986-87..2017-18 arasında; nedenleri veride yok ve kaynakla doğrulanmadı. "Ceza maçı" diye yazmayın; "diğer seyircisiz maçlar" deyin.
- `IS NULL` ilk kez Ders 10'da; `ROUND`, `COUNT(DISTINCT …)` Ders 7'de öğretiliyor.
- CASE alıştırmalarında cevap metin olarak karşılaştırılır (`'G'`, `'B'`, `'M'`). İngilizce sürümde etiketler İngilizceye uyarlanmalı (`'W'`, `'D'`, `'L'`) ve görev metninde açıkça yazılmalı.
- Takım adları veri setindeki dönemin adlarıdır; kulüp ad değişiklikleri birleştirilmemiştir.
- Puan sistemi (galibiyete 2 → 3 puan) değişti; geçiş sezonunu kaynakla (bağlantı vererek) doğrulamadan kullanmayın.

## Sayfada denemek

`cd site && npm run dev` → `http://localhost:4321/tr/dersler/<slug>/` (port doluysa Astro başka port seçer). `npm run build` kullanmayın (iki oturum aynı `dist/`'e yazar).
