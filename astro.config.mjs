import { defineConfig } from 'astro/config';
import icon from 'astro-icon';

// Fully static output (dist/) for Cloudflare Pages.
// format: 'file' + trailingSlash: 'never' keeps the URLs of the old site
// (/books, /newsletter, /contact): Pages serves books.html at /books.
export default defineConfig({
  site: 'https://wesleyejoseph.com',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'never' },
  integrations: [icon()],
  // Never inline scripts or assets: keeps the strict CSP (script-src 'self') valid.
  vite: { build: { assetsInlineLimit: 0 } },
});
