import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** `standalone`: a print-style page without the site header, footer or skip link (the CV). */
type Page = { path: string; lang: 'en' | 'es'; noindex?: true; standalone?: true };

// Every route the site ships. New pages must be added here so they get smoke + a11y coverage;
// quality.spec.ts fails when the build contains a route that isn't listed.
export const pages: readonly Page[] = [
  { path: '/', lang: 'en' },
  { path: '/es/', lang: 'es' },
  { path: '/blog/', lang: 'en' },
  { path: '/es/blog/', lang: 'es' },
  { path: '/design-system/', lang: 'en' },
  { path: '/es/design-system/', lang: 'es' },
  { path: '/cv/', lang: 'en', noindex: true, standalone: true },
  { path: '/es/cv/', lang: 'es', noindex: true, standalone: true },
  { path: '/blog/why-this-site-tests-itself/', lang: 'en' },
  { path: '/es/blog/por-que-este-sitio-se-prueba-a-si-mismo/', lang: 'es' },
  { path: '/blog/a-certification-opens-a-window/', lang: 'en' },
  { path: '/es/blog/una-certificacion-abre-una-ventana/', lang: 'es' },
  { path: '/blog/276-attacks-defended-who-defended-them/', lang: 'en' },
  { path: '/es/blog/276-ataques-defendidos-quien-los-defendio/', lang: 'es' },
];

/** Routes in the production build (`dist/`), as URL paths. */
export function builtRoutes(dir = 'dist', base = ''): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return name === '_astro' ? [] : builtRoutes(full, `${base}/${name}`);
    return name === 'index.html' ? [`${base}/`] : [];
  });
}

/** Published (non-draft) blog posts per language, read from the content files. */
export function publishedPosts(lang: 'en' | 'es'): number {
  const dir = join('src/content/blog', lang);
  return readdirSync(dir).filter((f) => f.endsWith('.md') && !/^draft:\s*true\s*$/m.test(readFileSync(join(dir, f), 'utf8'))).length;
}
