// Gostilna in picerija Mrak Mikoza, Sebastijan Rutar s.p. (Ilirska Bistrica): predogled spletne strani na alejkump.si/p/mrak-mikoza/.
// Vir: src/pages/p/mrak-mikoza/*.astro -> dist/p/mrak-mikoza/**/index.html; dist/p/mrak-mikoza se prekopira v ../p/mrak-mikoza.
import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://alejkump.si',
  output: 'static',
  outDir: './dist',
  build: { format: 'directory', inlineStylesheets: 'always' },
  compressHTML: false,
  trailingSlash: 'ignore',
});
