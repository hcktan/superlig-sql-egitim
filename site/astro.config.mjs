// @ts-check
import { defineConfig } from 'astro/config';

// Barındırma henüz belli değil. Site bir alt klasörde yayınlanacaksa `base` ayarlayın
// (ör. base: '/superlig-sql'); tüm iç bağlantılar ve veri tabanı yolları buna uyar.
export default defineConfig({
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
