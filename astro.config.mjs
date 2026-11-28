// @ts-check
import { createHash } from 'node:crypto';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { JS_CLASS } from './src/inline/scripts.mjs';

/** @param {string} code @returns {`sha256-${string}`} */
const sha256 = (code) => `sha256-${createHash('sha256').update(code).digest('base64')}`;

export default defineConfig({
  site: 'https://julianbeta.github.io',
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      // The CV pages are noindex (the PDFs are the shareable version); the 404 page is never listed.
      filter: (page) => !/\/cv\/$/.test(page),
      i18n: { defaultLocale: 'en', locales: { en: 'en', es: 'es' } },
    }),
  ],
  security: {
    // GitHub Pages can't send headers, so Astro writes the policy as a <meta> tag and hashes every
    // script and <style> it emits. Inline style attributes (design-system swatches, hero delays) are
    // allowed through style-src-attr only; scripts stay hash-locked.
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "manifest-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
      ],
      scriptDirective: { resources: ["'self'"], hashes: [sha256(JS_CLASS)] },
      styleDirective: { resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }] },
    },
  },
});
