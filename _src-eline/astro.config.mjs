// ELINE, Katja Okorn s.p. (Kočevje): prenova spletne strani eline.si, predogled na alejkump.si/p/eline/.
// Vir: src/pages/p/eline/*.astro -> dist/p/eline/**/index.html; dist/p/eline se prekopira v ../p/eline.
import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://alejkump.si',
  output: 'static',
  outDir: './dist',
  build: { format: 'directory', inlineStylesheets: 'always' },
  compressHTML: false,
  trailingSlash: 'ignore',
});
