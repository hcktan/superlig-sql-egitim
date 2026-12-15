// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages: https://hcktan.github.io/superlig-sql-egitim/
// Kendi alan adı bağlanınca `site` değişir ve `base` '/' olur.
export default defineConfig({
  site: 'https://hcktan.github.io',
  base: '/superlig-sql-egitim',
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
