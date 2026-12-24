import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://jattanjie21.github.io',
  base: '/awesome-tools',
  srcDir: './site/src',
  publicDir: './site/public',
  devToolbar: { enabled: false },
});
