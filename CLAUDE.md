# Süper Lig ile SQL Öğren — proje kuralları

Bu dosya, bu klasörde çalışan her Claude oturumu için ortak kurallardır.

## Proje

SQL'e sıfırdan başlayanlar için, tarayıcıda çalışan, Türkçe (öncelikli) ve İngilizce bir ders sitesi.
SQLBolt tarzı kısa dersler ve alıştırmalar; tüm dersler tek veri setini kullanır: Süper Lig maçları.

- Plan dokümanı (tek doğru kaynak): https://claude.ai/artifact/GayK3zsRXizp3dQCTWZXyC
- Proje yöneticisi: bu projeyi başlatan ana oturum. Görevler oradan dağıtılır, sonuçlar oraya raporlanır.

## Alınmış kararlar

- Veri: OpenML 43841 "Turkish Super League Matches (1959-2021)", CC0. https://www.openml.org/d/43841
- İlk sürümde yarım sezon yok: 2020-21 sezonu tamamen çıkarılır. Veri 1958-59 ile 2019-20 arasıdır.
- Şema dili: Türkçe sürümde Türkçe adlar (`maclar`, `takimlar`), İngilizce sürümde İngilizce adlar (`matches`, `teams`). Tablo/sütun adlarında Türkçe karakter yok (ASCII); veri değerlerinde (takım adları vb.) doğru Türkçe karakter var.
- `takimlar` sütunları: `ad`, `sehir`, `kurulus_yili`, `renkler`.
- `maclar` sütunları: `mac_id, tarih (YYYY-AA-GG), sezon ('1958-59'), hafta, ev_sahibi, deplasman, ev_gol, dep_gol, ev_gol_iy, dep_gol_iy, ev_kirmizi, dep_kirmizi, seyircili (0/1), tarafsiz_saha (0/1)`. Toplam gol, gol farkı, sonuç gibi türetilmiş sütunlar YOK (derslerin konusu).
- JOIN takım adıyla yapılır: `maclar.ev_sahibi = takimlar.ad`.
- Proje bölümü Fenerbahçe üzerinden kurgulanır.
- Teknik: statik site, Astro, sql.js (tarayıcıda SQLite), CodeMirror, ilerleme localStorage'da. Barındırma: GitHub Pages (https://hcktan.github.io/superlig-sql-egitim/), `main`'e her gönderimde `.github/workflows/deploy.yml` otomatik yayınlar; testler geçmezse yayın çıkmaz.

## Klasörler ve sahiplik

Her oturum yalnızca kendi klasöründe yazar; başka klasöre dokunmaz.

| Klasör | Sahibi |
|---|---|
| `data/` | Veri hazırlığı oturumu |
| `site/` | Site / prototip oturumu |
| `content/lessons/` | İçerik (ders yazımı) oturumları; her oturum yalnızca kendisine verilen ders dosyalarına yazar |
| `content/curriculum.json`, `content/YAZIM_KILAVUZU.md` | Proje yöneticisi |
| `CLAUDE.md`, kök dosyalar | Proje yöneticisi |

## Çalışma kuralları

- **Commit atmayın, dal değiştirmeyin.** Commit'leri proje yöneticisi inceledikten sonra atar.
- Futbolla ilgili hiçbir bilgiyi ezberden yazmayın. Her iddia ya veri tabanındaki bir sorgunun sonucudur ya da bağlantısı verilen bir kaynaktan gelir.
- Takım bilgileri (şehir, kuruluş yılı, renkler) için kaynak gösterin (tercihen Wikidata, CC0). Doğrulanamayanı boş bırakıp listeleyin.
- Ders metinleri ve arayüz: önce Türkçe. İngilizce düz çeviri değil, uyarlamadır.
- İş bitince kısa bir rapor yazın: ne yapıldı, hangi dosyalar, nasıl çalıştırılır, açık sorular.
