// İlerleme localStorage'da tutulur. Anahtarlar dil bağımsızdır (alıştırma id'si, ör. "1-2"),
// böylece Türkçede çözülen alıştırma İngilizcede de çözülmüş görünür.
const KEY = 'slsql:v1:progress';

interface Progress {
  solved: Record<string, true>;
  drafts: Record<string, string>; // dile göre son yazılan sorgu: "tr:1-2" → "SELECT …"
}

function read(): Progress {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { solved: p.solved ?? {}, drafts: p.drafts ?? {} };
  } catch {
    return { solved: {}, drafts: {} };
  }
}

function write(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* gizli sekme vb.: ilerleme kaydedilmez, site yine çalışır */
  }
}

export const isSolved = (id: string) => !!read().solved[id];

export function markSolved(id: string) {
  const p = read();
  p.solved[id] = true;
  write(p);
}

export const getDraft = (lang: string, id: string) => read().drafts[`${lang}:${id}`];

export function saveDraft(lang: string, id: string, sql: string) {
  const p = read();
  p.drafts[`${lang}:${id}`] = sql;
  write(p);
}

export function solvedIds(): string[] {
  return Object.keys(read().solved);
}
