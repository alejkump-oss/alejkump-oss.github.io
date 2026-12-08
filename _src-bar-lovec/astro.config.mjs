import { defineConfig } from 'astro/config';

// Bar Lovec preview - served from https://alejkump.si/p/bar-lovec/
export default defineConfig({
  site: 'https://alejkump.si',
  base: '/p/bar-lovec',
  trailingSlash: 'always',
  output: 'static',
  build: { format: 'directory', assets: 'assets/build' },
  compressHTML: true,
});
