import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// GitHub Pages project site: https://<SITE_USER>.github.io/rockfm-support/
// SITE_USER/BASE_PATH are overridable for a future custom domain
// (set SITE_URL=https://rockfm.example BASE_PATH=/ and redeploy).
const user = process.env.SITE_USER ?? 'jphermans';
const base = process.env.BASE_PATH ?? '/rockfm-support';

export default defineConfig({
  site: process.env.SITE_URL ?? `https://${user}.github.io`,
  base,
  trailingSlash: 'ignore',
  output: 'static',
  integrations: [sitemap()],
  build: {
    inlineStylesheets: 'auto',
  },
});
