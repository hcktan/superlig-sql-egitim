// Tüm arayüz metinleri bu dosyada. Yeni bir metin eklerken iki dili de doldurun.
// Ders metinleri burada DEĞİL, src/content/lessons/<dil>/ altındaki Markdown dosyalarındadır.

export const languages = { tr: 'Türkçe', en: 'English' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'tr';

const tr = {
  'site.title': 'Süper Lig ile SQL Öğren',
  'site.tagline': 'Gerçek maç verisiyle, tarayıcında, adım adım SQL.',
  'nav.lessons': 'Dersler',
  'nav.menu': 'Ders listesi',
  'nav.close': 'Kapat',
  'nav.soon': 'yakında',
  'nav.lesson': 'Ders',
  'nav.prev': 'Önceki ders',
  'nav.next': 'Sonraki ders',
  'nav.start': 'Derse başla',
  'nav.continue': 'Devam et: Ders {n}',
  'theme.toDark': 'Koyu temaya geç',
  'theme.toLight': 'Açık temaya geç',
  'section.half1': '1. Devre · Temeller',
  'section.half2': '2. Devre · Özetlemek ve birleştirmek',
  'section.project': 'Proje',
  'map.label': 'Ders haritası',
  'map.done': 'Bitti',
  'map.started': 'Devam ediyor',
  'map.todo': 'Başlanmadı',
  'map.project': 'Proje',
  'course.progress': '{done}/{total} ders tamam',
  'steps.label': 'Alıştırmalar',
  'recap.title': 'Bu dersteki durumun',
  'recap.titleDone': 'Ders {n} bitti.',
  'recap.solved': 'alıştırma çözüldü',
  'recap.hints': 'alıştırmada ipucuna bakıldı',
  'recap.next': 'Sırada',
  'recap.learned': 'Yeni öğrendiklerin',
  'recap.last': 'Bu, şimdilik son ders.',
  'lang.switch': 'English',
  'lang.switchLabel': 'Switch to English',
  'schema.title': 'Tablolar',
  'schema.loading': 'Veri tabanı yükleniyor…',
  'schema.rows': 'satır',
  'example.title': 'Örnek',
  'run': 'Çalıştır',
  'run.shortcut': 'Ctrl/⌘ + Enter',
  'reset': 'Baştan al',
  'result.empty': 'Sorgu çalıştı ama hiç satır dönmedi.',
  'result.rows': '{n} satır',
  'result.truncated': 'İlk {shown} satır gösteriliyor (toplam {n}).',
  'result.noresult': 'Sorgu çalıştı ama bir tablo döndürmedi.',
  'result.placeholder': 'Sonuç burada görünecek.',
  'exercises.title': 'Alıştırmalar',
  'exercise': 'Alıştırma',
  'exercise.check': 'Çalıştır ve kontrol et',
  'exercise.hint': 'İpucu',
  'exercise.showSolution': 'Çözümü göster',
  'exercise.hideSolution': 'Çözümü gizle',
  'exercise.solved': 'Çözüldü',
  'exercise.orderMatters': 'Bu alıştırmada satırların sırası da önemli.',
  'exercise.placeholder': 'Sorgunu buraya yaz…',
  'check.correct': 'Doğru! Sonucun beklenen sonuçla aynı.',
  'check.colCount': 'Neredeyse: sonucunda {got} sütun var, {want} sütun bekleniyordu.',
  'check.rowCount': 'Neredeyse: sonucunda {got} satır var, {want} satır bekleniyordu.',
  'check.values': 'Sütun ve satır sayısı doğru ama bazı değerler farklı. Sütunların sırasını kontrol et.',
  'check.order': 'Değerler doğru ama satırların sırası farklı. Bu alıştırmada sıra önemli.',
  'check.empty': 'Önce bir sorgu yaz.',
  'check.noTable': 'Sorgun bir tablo döndürmedi. SELECT ile başlayan bir sorgu dene.',
  'db.loadError': 'Veri tabanı yüklenemedi. Sayfayı yenilemeyi dene.',
  'db.sample': 'Örnek veri',
  'progress.done': '{done}/{total} alıştırma çözüldü',
  'footer.data': 'Veri: OpenML 43841 “Turkish Super League Matches (1959-2021)”, CC0.',
  // Hata mesajları ({x} yer tutucusu SQLite'ın verdiği adla doldurulur)
  'err.title': 'Sorguda bir hata var',
  'err.noTable': '“{x}” adında bir tablo yok. Tablo adlarını Tablolar panelinden kontrol et.',
  'err.noColumn': '“{x}” adında bir sütun yok. Yazımı ve sütunun bu tabloda olup olmadığını kontrol et.',
  'err.syntaxNear': '“{x}” yakınında yazım hatası var. Eksik ya da fazla virgül, yanlış yazılmış bir anahtar kelime olabilir.',
  'err.incomplete': 'Sorgu yarım kalmış görünüyor. Eksik bir sütun adı, tablo adı ya da kapanmamış tırnak/parantez olabilir.',
  'err.noTablesSpecified': 'SELECT * kullandın ama FROM ile bir tablo belirtmedin.',
  'err.ambiguous': '“{x}” sütunu birden çok tabloda var; hangi tablodan geldiğini belirt (ör. tablo.sütun).',
  'err.readonly': 'Bu sitede veri tabanı salt okunur: sadece SELECT sorguları çalışır.',
  'err.noSuchFunction': '“{x}” adında bir fonksiyon yok.',
  'err.generic': 'SQLite bir hata bildirdi.',
  'err.raw': 'SQLite mesajı',
};

const en: Record<keyof typeof tr, string> = {
  'site.title': 'Learn SQL with the Süper Lig',
  'site.tagline': 'Step-by-step SQL in your browser, with real match data.',
  'nav.lessons': 'Lessons',
  'nav.menu': 'Lesson list',
  'nav.close': 'Close',
  'nav.soon': 'soon',
  'nav.lesson': 'Lesson',
  'nav.prev': 'Previous lesson',
  'nav.next': 'Next lesson',
  'nav.start': 'Start the lesson',
  'nav.continue': 'Continue: Lesson {n}',
  'theme.toDark': 'Switch to dark theme',
  'theme.toLight': 'Switch to light theme',
  'section.half1': 'First half · The basics',
  'section.half2': 'Second half · Summarising and joining',
  'section.project': 'Project',
  'map.label': 'Lesson map',
  'map.done': 'Done',
  'map.started': 'In progress',
  'map.todo': 'Not started',
  'map.project': 'Project',
  'course.progress': '{done}/{total} lessons done',
  'steps.label': 'Exercises',
  'recap.title': 'Where you are in this lesson',
  'recap.titleDone': 'Lesson {n} done.',
  'recap.solved': 'exercises solved',
  'recap.hints': 'exercises where you opened the hint',
  'recap.next': 'Next',
  'recap.learned': 'New in this lesson',
  'recap.last': 'This is the last lesson for now.',
  'lang.switch': 'Türkçe',
  'lang.switchLabel': 'Türkçeye geç',
  'schema.title': 'Tables',
  'schema.loading': 'Loading the database…',
  'schema.rows': 'rows',
  'example.title': 'Example',
  'run': 'Run',
  'run.shortcut': 'Ctrl/⌘ + Enter',
  'reset': 'Reset',
  'result.empty': 'The query ran but returned no rows.',
  'result.rows': '{n} rows',
  'result.truncated': 'Showing the first {shown} rows (of {n}).',
  'result.noresult': 'The query ran but did not return a table.',
  'result.placeholder': 'Results will appear here.',
  'exercises.title': 'Exercises',
  'exercise': 'Exercise',
  'exercise.check': 'Run and check',
  'exercise.hint': 'Hint',
  'exercise.showSolution': 'Show solution',
  'exercise.hideSolution': 'Hide solution',
  'exercise.solved': 'Solved',
  'exercise.orderMatters': 'Row order matters in this exercise.',
  'exercise.placeholder': 'Write your query here…',
  'check.correct': 'Correct! Your result matches the expected one.',
  'check.colCount': 'Close: your result has {got} columns, expected {want}.',
  'check.rowCount': 'Close: your result has {got} rows, expected {want}.',
  'check.values': 'Right number of rows and columns, but some values differ. Check the column order.',
  'check.order': 'The values are right but the rows are in a different order. Order matters here.',
  'check.empty': 'Write a query first.',
  'check.noTable': 'Your query did not return a table. Try a query that starts with SELECT.',
  'db.loadError': 'The database could not be loaded. Try reloading the page.',
  'db.sample': 'Sample data',
  'progress.done': '{done}/{total} exercises solved',
  'footer.data': 'Data: OpenML 43841 “Turkish Super League Matches (1959-2021)”, CC0.',
  'err.title': 'There is a problem with the query',
  'err.noTable': 'There is no table called “{x}”. Check the table names in the Tables panel.',
  'err.noColumn': 'There is no column called “{x}”. Check the spelling and whether the column is in this table.',
  'err.syntaxNear': 'Syntax error near “{x}”. Look for a missing or extra comma, or a misspelled keyword.',
  'err.incomplete': 'The query looks unfinished: a missing column or table name, or an unclosed quote or parenthesis.',
  'err.noTablesSpecified': 'You used SELECT * but did not name a table with FROM.',
  'err.ambiguous': 'The column “{x}” exists in more than one table; say which one (e.g. table.column).',
  'err.readonly': 'The database is read-only on this site: only SELECT queries run.',
  'err.noSuchFunction': 'There is no function called “{x}”.',
  'err.generic': 'SQLite reported an error.',
  'err.raw': 'SQLite message',
};

export const ui = { tr, en };
export type UIKey = keyof typeof tr;

export function t(lang: Lang, key: UIKey, vars: Record<string, string | number> = {}): string {
  return fill(ui[lang][key], vars);
}

export function fill(s: string, vars: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}

// --- Yollar -------------------------------------------------------------
// Ders adresleri dile göre farklı bölüm adı kullanır: /tr/dersler/…, /en/lessons/…
export const lessonSection: Record<Lang, string> = { tr: 'dersler', en: 'lessons' };

/** BASE_URL'e göre site içi yol üretir (ör. url('tr/') → '/tr/' veya '/alt-klasor/tr/'). */
export function url(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}

export function lessonUrl(lang: Lang, slug: string): string {
  return url(`${lang}/${lessonSection[lang]}/${slug}/`);
}

export function homeUrl(lang: Lang): string {
  return url(`${lang}/`);
}

/** Veri tabanı dosyasının adresi. Gerçek dosyalar aynı adla public/db/ altına konur. */
export function dbUrl(lang: Lang): string {
  return url(`db/superlig_${lang}.db`);
}

export function otherLang(lang: Lang): Lang {
  return lang === 'tr' ? 'en' : 'tr';
}
