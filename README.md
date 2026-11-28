# julianbeta.github.io

[![Test & Deploy](https://github.com/JulianBeta/JulianBeta.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/JulianBeta/JulianBeta.github.io/actions/workflows/ci.yml)

Personal site of **Julian Betancourt Cuervo**, Senior QA Automation Engineer.
Live at **https://julianbeta.github.io** (English) and **/es/** (Español).

A QA engineer's portfolio should be tested like a product, so this one is: every push runs a
Playwright suite against the production build, and GitHub Pages only deploys if it passes.

## What's on the site

| Section | Content |
|---|---|
| Hero | Name, role switch (Senior QA Automation Engineer / QA Lead) and Inspect mode, which reveals a working Playwright locator for each element (EN + ES) |
| About, Experience, Skills | Summary and career stats, career timeline, skills and certifications (EN + ES) |
| Projects | Portfolio repos: this site, [playwright-pom-saucedemo](https://github.com/JulianBeta/playwright-pom-saucedemo), [Coda · LLM evals](https://github.com/JulianBeta/composition-coach-llm-evals) (in progress) and planned work |
| Development Collaborations | Freelance sites with their development and testing stacks: Gloria Norato, Laura Moth, Juan Pablo Huston |
| Blog | Bilingual posts with RSS feeds (`/rss.xml`, `/es/rss.xml`) |
| Design system | Full documentation of the tokens, components and rules, with live examples (`/design-system/`, `/es/design-system/`) |
| CV | Two-page CV generated from the site data, as web pages (`/cv/`, `/es/cv/`) and downloadable PDFs |

## What's tested

| Suite | Checks |
|---|---|
| `tests/home.spec.ts` | Profile, experience and projects render; brand fonts load; CV download serves the right PDF per language; contact links; in-page navigation (desktop header and mobile menu) |
| `tests/nav.spec.ts` | Main navigation in both languages: header row on desktop, Menu popover on phones (opens, Escape, closes after a link, works without JS, fits 320px); footer links; keyboard order and skip link |
| `tests/hero.spec.ts` | Role switch; **every locator Inspect mode offers finds exactly one visible element** in both roles and languages; hover, keyboard and touch (including iPhone taps, where buttons don't take focus); the locator is the description, not the accessible name; clipboard success and failure; reduced motion; 320px screens; no JavaScript; accessibility with a tip open |
| `tests/design-system.spec.ts` | Documented colors match the live CSS variables; every token and component is documented; text pairs reach 4.5:1 in both themes, **measured from rendered samples**; no motion anywhere with reduced motion on; no overflow at 320px |
| `tests/i18n.spec.ts` | Language switch round-trips EN ⇄ ES on every page type and published post; every `translation` points to a published post; no English-only labels on Spanish pages; mixed-language text carries `lang`; Spanish month format |
| `tests/quality.spec.ts` | axe-core **WCAG 2.2** A/AA scan (every route and the 404 page), SEO metadata (canonical, hreflang, description), social cards and structured data (`og:type=article` and `BlogPosting` on posts, `Person` on home), internal links return 200, anchors resolve, RSS feeds list exactly the published posts, sitemap lists exactly the indexable routes, **every built route is listed in `tests/pages.ts`**, bilingual 404 page |
| `tests/security.spec.ts` | Every page ships the CSP and referrer policy, and **nothing on it violates the CSP**; no cookies or storage; the privacy note in both languages |
| `tests/live.spec.ts` | `@live` smoke tests: what must always hold on the deployed site. CI runs them against https://julianbeta.github.io after each deploy |
| `tests/cv.spec.ts` | CV content rules (current role first, certifications only, Coda project listed, no freelance collaborations), brand fonts, `noindex`, accessibility, two printed pages; **committed PDFs** match the current CV text and fit on two pages |
| `tests/brand.spec.ts` | Favicons, web manifest icons and the social image are served; logo in header, divider and footer; accessible icon links |
| `tests/collaborations.spec.ts` | Collaborations section in both languages: one card per client, live-site links, repo links only for public repos, testing stack only where tests exist, screenshots served |
| `tests/fonts.ts`, `tests/pages.ts`, `tests/nav.ts` | Helpers: a font check that fails when a font isn't really loaded; the list of routes that get smoke + accessibility coverage (checked against the build); the main nav as a visitor reaches it on each screen size |

Runs on desktop Chromium, Android (Pixel 7, Chromium) and iPhone (iPhone 13, WebKit). In CI a test that only passes
on retry fails the run.

## Stack

[Astro](https://astro.build) (static; client JavaScript is the hero's small, dependency-free script, a one-line `js` class
marker and a 3-line helper that closes the mobile menu after a link is chosen; the menu itself is a native popover) ·
TypeScript · Fontsource (Oswald, Nunito) · Tabler Icons via Iconify · `@astrojs/sitemap` ·
Playwright · @axe-core/playwright · GitHub Actions · GitHub Pages

## Run locally

```bash
npm install
npx playwright install chromium
npm run dev          # http://localhost:4321
npm run build        # type-check + static build into dist/
npm test             # Playwright against the built site
npm run cv           # rebuild and regenerate both CV PDFs (see below)
npm run links        # check every external link in dist/ (also runs weekly in CI)
BASE_URL=https://julianbeta.github.io npx playwright test --grep @live --project=chromium   # smoke-test the live site
```

Local test runs serve the build on port 4329, never astro dev's 4321. Node 22 (`.nvmrc`).

## Editing content

- Profile, experience, skills, certifications, projects and collaborations: [`src/data/profile.ts`](src/data/profile.ts)
  (EN + ES side by side). Collaboration screenshots live in `public/img/collab/`.
- UI strings: [`src/data/i18n.ts`](src/data/i18n.ts)
- Design system: tokens in [`src/data/design-system/tokens.json`](src/data/design-system/tokens.json), component docs in
  [`src/data/design-system.ts`](src/data/design-system.ts). `tests/design-system.spec.ts` fails if a documented color no longer
  matches `src/styles/global.css`.
- Blog posts: `src/content/blog/{en,es}/*.md`. Set `translation:` in the frontmatter to the slug of the other-language
  version so the language switch links them.
- New routes must be added to [`tests/pages.ts`](tests/pages.ts) to get smoke + accessibility coverage; a test fails until they are.
- Inline scripts that must run before paint live in [`src/inline/scripts.mjs`](src/inline/scripts.mjs): `astro.config.mjs` hashes
  them for the Content-Security-Policy. Any other inline `<script is:inline>` will be blocked by the CSP (`tests/security.spec.ts` fails).
- CV (English + Spanish): generated from the same `profile.ts` data; layout lives in `src/components/CV.astro`. After
  editing, run `npm run cv` to regenerate both PDFs and `public/cv/cv-manifest.json`, then commit them.
  `tests/cv.spec.ts` fails if the committed PDFs no longer match the CV **text** or are longer than two pages.
- Brand: palette Ink Black `#011627`, Hot Fuchsia `#FF3366`, Light Sea Green `#2EC4B6`, Bright Snow `#F6F7F8`, Blue Bell
  `#20A4F3`; fonts Oswald (headings) and Nunito (text). Logo: `src/components/Logo.astro`; icons:
  `src/components/Icon.astro`.

## Code review

A read-only **code-reviewer** subagent for Claude Code reviews the code and the tests for bugs and readability:
[`.claude/agents/code-reviewer.md`](.claude/agents/code-reviewer.md). Run `/review-site` (whole repo), `/review-site tests`
or `/review-site changes`; reports and their triage are kept in [`docs/code-review/`](docs/code-review/README.md).
None of this is part of the published site.

## CI

[`.github/workflows/ci.yml`](.github/workflows/ci.yml): production-dependency audit, type-check, build and the full
Playwright suite (Chromium + WebKit) on every push and pull request; on `main`, deploy to GitHub Pages only when everything
passes, then smoke-test the live site. Pages permissions are granted to the deploy job only, a running deploy is never
cancelled by a newer push, and every action is pinned to a commit SHA.
[`.github/workflows/links.yml`](.github/workflows/links.yml) checks external links every Monday and opens an issue when
one breaks. [Dependabot](.github/dependabot.yml) proposes npm and Actions updates weekly, once a release is two weeks old.

## Security and privacy

GitHub Pages can't send security headers, so the policy ships in `<meta>` tags: a Content-Security-Policy generated by
Astro (`security.csp` in [`astro.config.mjs`](astro.config.mjs): scripts and style blocks are hash-locked; only inline
`style` attributes are allowed) and `Referrer-Policy: strict-origin-when-cross-origin`. The site sets no cookies, uses
no storage and loads nothing from third parties (fonts are bundled, icons inlined), as the footer states.
