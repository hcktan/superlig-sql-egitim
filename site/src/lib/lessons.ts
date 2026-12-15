import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n/ui';
import type { SectionId } from './sections';

export type Lesson = CollectionEntry<'lessons'>;

/** Bir dildeki yazılmış dersler; slug dosya adından gelir (lessons/tr/1-select.md → "1-select"). */
export async function lessonsFor(lang: Lang) {
  const all = await getCollection('lessons', (e) => e.id.startsWith(`${lang}/`));
  return all
    .map((entry) => ({ entry, slug: entry.id.slice(lang.length + 1) }))
    .sort((a, b) => a.entry.data.number - b.entry.data.number);
}

export interface NavItem {
  number: number;
  slug: string;
  title: string;
  active: boolean;
  section: SectionId;
  exerciseIds: string[];
}

/** 13 dersin listesi: başlıklar curriculum.json'dan, "aktif" = o dilde ders dosyası var. */
export async function navItems(lang: Lang): Promise<NavItem[]> {
  const curriculum = (await getCollection('curriculum')).map((c) => c.data).sort((a, b) => a.number - b.number);
  const written = await lessonsFor(lang);
  return curriculum.map((c) => {
    const w = written.find((l) => l.entry.data.number === c.number);
    return {
      number: c.number,
      slug: w?.slug ?? c.slug,
      title: c.title[lang],
      active: !!w,
      section: c.section,
      exerciseIds: w?.entry.data.exercises.map((e) => e.id) ?? [],
    };
  });
}
