// Checks every external link in the built site (dist/): project repos, client sites, social profiles, sources
// cited in posts. Run weekly by .github/workflows/links.yml, which opens an issue when something breaks.
// Usage: npm run build && node scripts/check-external-links.mjs   (writes a Markdown report to stdout)
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'https://julianbeta.github.io';
// Sites that refuse automated requests: a block isn't a broken link, so these statuses are reported, not failed.
const BOT_BLOCKED = new Set([403, 429, 999]);

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? htmlFiles(full) : name.endsWith('.html') ? [full] : [];
  });
}

// url -> pages that link to it
const links = new Map();
for (const file of htmlFiles('dist')) {
  const page = file.replace(/^dist/, '').replace(/index\.html$/, '');
  for (const [, href] of readFileSync(file, 'utf8').matchAll(/<a\b[^>]*\bhref="(https?:\/\/[^"]+)"/g)) {
    const url = href.replace(/&amp;/g, '&');
    // This site's own pages are covered by the test suite; its sibling project sites are not.
    if (url.startsWith(SITE) && !/^https:\/\/julianbeta\.github\.io\/[^/]+-[^/]+\//.test(url)) continue;
    if (!links.has(url)) links.set(url, new Set());
    links.get(url).add(page);
  }
}

async function check(url) {
  const opts = { redirect: 'follow', signal: AbortSignal.timeout(15_000), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } };
  try {
    let res = await fetch(url, { ...opts, method: 'HEAD' });
    if (res.status === 405 || res.status === 501) res = await fetch(url, { ...opts, method: 'GET' });
    return res.status;
  } catch (e) {
    return `error: ${e.cause?.code ?? e.name}`;
  }
}

const results = await Promise.all([...links.keys()].map(async (url) => ({ url, status: await check(url) })));
const broken = results.filter((r) => typeof r.status !== 'number' || (r.status >= 400 && !BOT_BLOCKED.has(r.status)));
const blocked = results.filter((r) => BOT_BLOCKED.has(r.status));

const row = ({ url, status }) => `| ${status} | ${url} | ${[...links.get(url)].join(', ')} |`;
console.log(`Checked ${results.length} external links: ${broken.length} broken, ${blocked.length} refused automated checks.\n`);
if (broken.length) console.log(['### Broken', '| Status | Link | Linked from |', '|---|---|---|', ...broken.map(row), ''].join('\n'));
if (blocked.length) console.log(['### Not checkable automatically (check by hand if in doubt)', '| Status | Link | Linked from |', '|---|---|---|', ...blocked.map(row)].join('\n'));
process.exitCode = broken.length ? 1 : 0;
