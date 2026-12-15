# data/ — Süper Lig veri hattı

Ham OpenML verisinden derslerde kullanılan iki SQLite veri tabanını üretir.
Sadece Python 3 standart kütüphanesi gerekir.

```bash
python3 data/build.py
```

Ham dosya yoksa indirir (`raw/`, gitignore'da), veri tabanlarını üretir, doğrulamayı çalıştırır.
Doğrulama başarısızsa çıkış kodu 1'dir. Çıktılar `build/` altındadır:

| Dosya | İçerik |
|---|---|
| `build/superlig_tr.db` | `maclar`, `takimlar` |
| `build/superlig_en.db` | `matches`, `teams` (aynı veri, İngilizce adlar ve renkler) |
| `build/dogrulama.txt` | doğrulama çıktısı ve dosya boyutları |

## Dosyalar

- `build.py` — ana betik (ARFF oku → dönüştür → SQLite yaz → doğrula).
- `takim_adlari.csv` — ham takım adı → Türkçe karakterli ad (`ham_ad, ad`). Elle kontrol edilir; düzeltme burada yapılır.
- `takimlar_kaynak.csv` — takım başına Wikidata QID, şehir, kuruluş yılı, renkler ve nedenleriyle `kontrol` notu. `build.py` bunu okur.
- `fetch_wikidata.py` — `takimlar_kaynak.csv`'nin otomatik sütunlarını Wikidata'dan (CC0) yeniler. Ağ gerekir; `build.py` çağırmaz. QID ve `eslesme_notu` sütunları elle yönetilir.

## Kurallar

- Veri 1958-59 .. 2019-20; 2020-21 çıkarılır (`EXCLUDED_SEASONS`).
- Tarihler YYYY-AA-GG. `mac_id` tarih, sonra ham dosyadaki sıraya göre verilir.
- Türetilmiş sütun yok (toplam gol, sonuç, vb.).
- İlk yarı golü maç sonu golünden fazla olan maçlarda (ham veri hatası) `ev_gol_iy`/`dep_gol_iy` NULL yapılır; satır korunur. Kural genel: `ev_gol_iy > ev_gol OR dep_gol_iy > dep_gol`.
- `takimlar` yalnızca veride maçı olan takımları içerir (72; Hatayspor yalnızca 2020-21'de oynadığı için yok).
- Şüpheli ya da Wikidata'da bulunmayan değerler boş (`NULL`) bırakılır; nedeni `takimlar_kaynak.csv` → `kontrol`.
- Renkler: Türkçe `Sarı-Lacivert`, İngilizce `Yellow-Navy Blue`.
