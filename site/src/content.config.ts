import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

// İçerik klasörü. Dersler ileride depo kökündeki `content/` klasörüne taşınacaksa
// sadece bu satırı '../content' yapmak yeterli.
const CONTENT_DIR = '../content';

const exercise = z.object({
  id: z.string(), // dil bağımsız kimlik; ilerleme bununla kaydedilir (ör. "1-1")
  task: z.string(), // görev metni (Markdown satır içi: `kod`, **kalın**)
  hint: z.string(),
  solution: z.string(), // çözüm sorgusu; cevap kontrolü bunun SONUCUYLA yapılır
  ordered: z.boolean().default(false), // true: satır sırası da karşılaştırılır
  starter: z.string().default(''), // editörde başlangıç metni
});

const lessons = defineCollection({
  // Dosya yolu: lessons/<dil>/<slug>.md  →  id: "<dil>/<slug>"
  loader: glob({ pattern: '*/*.md', base: `${CONTENT_DIR}/lessons` }),
  schema: z.object({
    number: z.number().int(),
    title: z.string(),
    description: z.string().optional(),
    example: z.object({ sql: z.string(), caption: z.string().optional() }),
    exercises: z.array(exercise),
    learned: z.array(z.string()).default([]), // ders sonu özetinde "Yeni öğrendiklerin"; boşsa kutu görünmez
  }),
});

// Ders listesi: 13 dersin numarası, slug'ı ve iki dildeki başlığı.
// Bir ders, o dil için Markdown dosyası varsa "aktif" sayılır.
const curriculum = defineCollection({
  loader: file(`${CONTENT_DIR}/curriculum.json`),
  schema: z.object({
    number: z.number().int(),
    slug: z.string(),
    title: z.object({ tr: z.string(), en: z.string() }),
    section: z.enum(['half1', 'half2', 'project']), // bölüm ("devre"); sıra ve başlıklar src/lib/sections.ts + ui.ts
  }),
});

// Tek sayfalık metinler (ör. ana sayfadaki giriş): pages/<dil>/<ad>.md  →  id: "<dil>/<ad>"
// Bir dilde dosya yoksa o dilde ilgili bölüm hiç gösterilmez.
const pages = defineCollection({
  loader: glob({ pattern: '*/*.md', base: `${CONTENT_DIR}/pages` }),
  schema: z.object({
    title: z.string(),
  }),
});

export const collections = { lessons, curriculum, pages };
