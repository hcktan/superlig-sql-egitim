import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

// İçerik klasörü. Dersler ileride depo kökündeki `content/` klasörüne taşınacaksa
// sadece bu satırı '../content' yapmak yeterli.
const CONTENT_DIR = './src/content';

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
  }),
});

export const collections = { lessons, curriculum };
