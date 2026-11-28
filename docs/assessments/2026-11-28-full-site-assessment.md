# Full site assessment: 2026-11-28

**Scope:** https://julianbeta.github.io, English and Spanish, at commit `fc866ad` (the same commit is local HEAD,
`origin/main` and the live deploy).
**Areas:** functionality, accessibility, the test suite, connections to projects and client sites, mobile,
security and compliance.
**Result:** the site is in good shape. Nothing is broken for visitors. The full suite passes (260 passed, 14
skipped, 0 failed) and every outbound link resolves. The main risks are what the suite **doesn't** look at (no
mobile navigation, iOS tap behaviour, WCAG 2.2, external links, the live site after deploy) and one privacy
decision: the phone number is published on the public CV page.

## 1. Summary

| Area | Grade | High | Med | Low | Info |
|---|---|---|---|---|---|
| Functionality and i18n | B+ | 0 | 2 | 6 | 1 |
| Accessibility | B | 0 | 3 | 3 | 1 |
| Test suite validity | B | 0 | 4 | 5 | 0 |
| Connections (projects, client sites) | A- | 0 | 1 | 1 | 1 |
| Mobile | C+ | 1 | 1 | 1 | 0 |
| Security and compliance | B | 1 | 2 | 5 | 0 |
| **Total** | | **2** | **13** | **21** | **3** |

**Top 5 actions**
1. **A-30 / A-31:** decide whether the phone number stays public on `/cv/`, `/es/cv/` and the PDFs.
2. **A-20:** add mobile navigation. Below 760px the header nav disappears and nothing replaces it.
3. **A-21:** make the hero tips work on iOS. Tapping the role switch or the CTAs does nothing in WebKit.
4. **A-14 + A-15:** scan for WCAG 2.2 AA and add WebKit to CI. That catches A-10 and A-21 automatically.
5. **A-25 + A-26:** add a post-deploy smoke test and a weekly external-link check.

## 2. Method

| Check | How | Result |
|---|---|---|
| Static review | Read all of `src/`, `tests/`, `scripts/`, CI and the earlier review reports | Findings below |
| Build | `npm ci && npm run build` (`astro check` + build) in a clean clone | 0 errors, 15 pages |
| Test suite | `CI=1 npx playwright test` (chromium + Pixel 7 projects) | **260 passed, 14 skipped, 0 failed** (21.5 s) |
| Dependencies | `npm audit`, `npm outdated` | 2 advisories (see A-36), 6 packages behind |
| Live site, desktop | Ad-hoc Playwright script on 15 live URLs (EN + ES): status, `lang`, meta tags, axe (WCAG 2.0/2.1/2.2 AA + best practice), first 12 tab stops | Findings below |
| Live site, mobile | Pixel 7 (412px), 320px, **iPhone 13 on WebKit** (new: never tested before): overflow, nav, tap targets, hero tap | Findings below |
| Headers and outbound links | `curl` on the live site and the 10 project, repo and client URLs | All 200 |

**What could not be checked:** a real iPhone (WebKit emulation stood in for it), a screen reader (the
locator `aria-label`s were reviewed by reading the code), and Firefox.

**Environment note:** the working copy is in iCloud Drive. Offloaded ("dataless") files made `git` and some
reads hang, with `read error while indexing astro.config.mjs: Operation canceled`. So the build and tests ran in
a clean clone of `origin/main` (A-37).

Severity: **High**: harms visitors or exposes data now. **Med**: real defect or gap worth planning.
**Low**: polish. **Info**: no action needed or decision only. **Lang** says which languages are affected.

---

## 3. Findings

### 3.1 Functionality and i18n

All 15 live routes return the right status. The language switch round-trips on every page type, RSS is
valid in both languages, there are no console errors, and there is no horizontal overflow at 320px.

| ID | Sev | Lang | Finding | Evidence | Action |
|---|---|---|---|---|---|
| A-01 | Med | ES | **The 404 page is English only, and it is also what `/es/*` misses get.** `lang="en"` and English copy on `/es/no-existe/`. | Live: `/es/no-existe/` → 404, `lang=en`. `src/pages/404.astro` | GitHub Pages serves only one `404.html`, so make it bilingual: an EN block and a `lang="es"` block, or a small script that switches the copy when `location.pathname` starts with `/es/`. Test: an `/es/…` miss shows Spanish text and links to `/es/`. |
| A-02 | Med | EN+ES | **No sitemap.** `/sitemap-index.xml` → 404 and `robots.txt` has no `Sitemap:` line (old R-15). | `astro.config.mjs`, `public/robots.txt` | Add `@astrojs/sitemap` and exclude the `noindex` pages (`/cv/`, `/es/cv/`, 404) with i18n `hreflang` entries. Add `Sitemap: https://julianbeta.github.io/sitemap-index.xml` to robots. Test: the sitemap lists every route in `tests/pages.ts` and none of the `noindex` routes. |
| A-03 | Low | EN+ES | **hreflang fallback:** a post with no `translation` declares the other language's blog *index* as its alternate. Nothing checks that the translated slug exists or is published. | `src/components/BlogPost.astro:15` | Leave out the alternate (and point the language switch to the index) when there is no translation. Add a content check in `content.config.ts` or a test that every `translation` resolves to a published post. |
| A-04 | Low | ES | **English labels on ES pages:** `aria-label="Main"` on the nav, `aria-label="Stack"` on every job's chip list (8 on `/es/`), and the "Email" social label. | `Base.astro:82`, `Home.astro:56`, `SocialLinks.astro:12`; live audit on `/es/` | Move them to `i18n.ts` ("Principal", "Tecnologías", "Correo"). The CV already does this ("Tecnologías"). Test: no element on an ES page has an aria-label from the EN label set. |
| A-05 | Low | EN+ES | **Mixed-language content has no `lang` markup:** English skill items and role names on ES pages, and a Spanish certification name on EN pages. Screen readers pronounce them with the wrong voice. | `src/data/profile.ts:37,47,223,230` | Wrap them in `lang="en"`/`lang="es"`, as the hero chips already do (`Hero.astro:79`). |
| A-06 | Low | EN+ES | **Blog posts use `og:type="website"`.** There is no `article:published_time`, no `og:locale:alternate` and no JSON-LD (0 blocks on every page). | `Base.astro:62`; live audit | Pass `ogType="article"` and the dates from `BlogPost.astro`. Add `og:locale:alternate` and `BlogPosting`/`Person` JSON-LD. Test: post pages have `og:type=article`. |
| A-07 | Low | EN+ES | **The web manifest** has no `id`, `start_url`, `scope`, `lang` or `description`, and its `name` "Julian Betancourt" doesn't match `profile.name`. | `public/site.webmanifest` | Add the fields and use the full name. Extend `brand.spec.ts` to check them. |
| A-08 | Low | ES | **`formatMonth` in ES** only strips " de ". If ICU outputs "sept." the period stays. | `src/data/i18n.ts:130` | Strip a trailing `.` too, and add a unit-style test for September in both languages. |
| A-09 | Info | EN+ES | The footer year (`Base.astro:103`) is fixed at build time, so it goes stale only if nothing is deployed in a new year. The untracked draft pair `tests-that-could-not-fail` / `tests-que-no-podian-fallar` is correctly not built (404 live). | | No action. Rebuild in January. |

### 3.2 Accessibility

Working well: landmarks, a translated skip link that comes first in the tab order, one `h1` per page, a
visible focus ring on every one of the first 12 tab stops (EN and ES), `aria-pressed` toggles, a `role="status"`
toast, Escape and focus return on the tip, and the live palette passes AA. The site is dark-only (`global.css:32`), so
the existing scans cover the only theme.

| ID | Sev | Lang | Finding | Evidence | Action |
|---|---|---|---|---|---|
| A-10 | Med | EN+ES | **WCAG 2.2 target size (2.5.8) fails on the CV:** the `tel:`, `mailto:` and GitHub links are under 24×24px. The suite scans for 2.1 only, so it doesn't catch this (see A-14). Pixel 7 also shows 4–18 links under 24px per page: footer social links, "All posts →", design-system TOC links and inline blog links. | axe `target-size` ×3 on live `/cv/` and `/es/cv/`; mobile audit | Give `.site-footer a`, `.cv-contact a`, the TOC and nav links `min-height: 24px` (44px for primary actions) and padding. Inline text links are exempt. |
| A-11 | Med | EN+ES | **Inspect mode starts on and adds code to the accessible names.** The name, description and skills become tab stops (`tabindex=0`, `role="group"`) labeled `Playwright locator: page.getByRole('heading'…)`. A screen-reader user hears code before the content and tabs through 2–3 extra stops before the CTAs. | `Hero.astro:203-205`; tab stops 11–12 in the live audit | Keep the real content as the accessible name. Put the locator in `aria-describedby` (or only in the tip), and consider starting Inspect mode off, or not adding the extra tab stops, for keyboard and screen-reader users. Confirm with VoiceOver and NVDA. |
| A-12 | Med | EN+ES | **The hint says "Hover or tap", but tapping does nothing on iOS** (see A-21). For touch users the hint is wrong. | `i18n.ts:19` and its ES twin | Fix A-21, or reword the hint for touch devices. |
| A-13 | Low | EN+ES | **Reduced motion leaves some motion running:** the `.btn:hover` translate, the collaboration image scale and the `.btn` transitions. | `global.css:180,289-290` | Add them to the `prefers-reduced-motion` block, and widen the test in `design-system.spec.ts:88-93` to check `transition` and `transform` on the whole page. |
| A-14b | Low | EN+ES | **`landmark-unique` (best practice)** on `/design-system/` and `/es/design-system/`: 4 sections share a landmark role with no unique name. | axe on live `#ds-color`, `#ds-contrast`, `#ds-spacing`, `#ds-motion` | Give each `<section>` an `aria-labelledby` pointing to its heading. |
| A-16 | Low | EN+ES | **A full-page axe scan without reduced motion** found 2 `color-contrast` hits on `/` once, mid-animation. They didn't come back on a rerun. The suite always scans with reduced motion, which is the right way to get a stable result. | First live audit run only | No code change. Document why the scan uses reduced motion in `quality.spec.ts`. |
| A-17 | Info | EN+ES | The language switch reads just "Español"/"English", with `lang` and `hreflang` set. That's fine. | `Base.astro:87` | None. |

### 3.3 Test suite validity

The suite is unusually strong for a portfolio. The hero spec runs every offered locator for real, the font
checks can fail, and the CV PDFs are fingerprinted. These are the gaps where a test can pass without
proving anything, or where nothing is tested:

| ID | Sev | Finding | Evidence | Action |
|---|---|---|---|---|
| A-14 | Med | **The axe scans don't use the WCAG 2.2 tags,** so A-10 passes CI. | `quality.spec.ts:11`, `cv.spec.ts:48`, `hero.spec.ts:216` | Add `'wcag22aa'` to all three, and keep `best-practice` as a separate non-blocking report. |
| A-15 | Med | **No WebKit project.** CI installs Chromium only (`ci.yml:28`) and "mobile" means Chromium emulating a Pixel 7. A-21 shows up only in WebKit. The iPhone item in the 11-07 report is still partial. | `playwright.config.ts` projects | Add `{ name: 'iphone', use: devices['iPhone 13'] }` and `npx playwright install --with-deps chromium webkit`. Leave out the desktop-only and PDF tests. |
| A-18 | Med | **Route coverage isn't enforced.** `tests/pages.ts` is missing `/cv/`, `/es/cv/` and the 404 page (so none of them get the SEO, link or axe checks from `quality.spec`), and nothing fails when a new route is added without a test (R-10). | `tests/pages.ts` | Generate the route list from `dist/**/index.html` (or from `getCollection` plus a fixed list) and assert it equals `pages.ts`. Add the 404 page to the axe scan. |
| A-19 | Med | **Tests that can pass without checking anything:** the anchor check (no `>0` guard, `quality.spec.ts:38-49`), the live CV page count (a count of 0 passes, `cv.spec.ts:56-57`), the manifest icon loop (`brand.spec.ts:17-18`), the 44px loop (`hero.spec.ts:202-207`), the design-system counts from regexes (`design-system.spec.ts:7-9`) and the screenshot loop (`collaborations.spec.ts:42-43`). | file:line as listed | Add `expect(list.length).toBeGreaterThan(0)` (or the expected count) before each loop. For the CV, assert `pages.length` is 1–2. |
| A-22 | Low | **The 404 test doesn't pin the language-switch target or `lang`** (R-19). `toContain('/es/')` is already satisfied by the "Inicio" link. | `quality.spec.ts:53-60` | Assert the switch's `href` and, after A-01, the Spanish copy. |
| A-23 | Low | **The contrast test trusts the build's own math.** It reads `data-contrast` instead of measuring rendered colors. | `design-system.spec.ts:51-56` | Compute contrast from `getComputedStyle` in the test, or rely on axe and drop the self-reported check. |
| A-24 | Low | **Not tested:** OG/Twitter tags other than `og:image`, the RSS item count matching the published posts, `robots.txt`, site-wide keyboard order (skip link → nav → switch), the 14 tests skipped on mobile that would become testable once A-20 is fixed. | | Add them as each related fix lands. |
| A-27 | Low | **Flakiness risks:** the CV fingerprint is taken on Pixel 7 with print media set *after* `goto` (`cv.spec.ts:71-75` vs `build-cv.mjs:25-28`), one-shot `scrollWidth` reads, the clipboard test is Chromium-only, and `retries: 1` in CI hides flaky tests. | | Run the CV fingerprint on desktop only (R-22), use `expect.poll` for layout reads, and set `failOnFlakyTests: true` or report flaky tests in the job summary. |
| A-28 | Low | **Local runs can hit the dev server:** `reuseExistingServer: !CI` on port 4321, which is also `astro dev`'s port (R-08). | `playwright.config.ts:23` | Use a dedicated port (for example 4329) for `astro preview`. |

**Earlier findings (R-xx):**
- **Baseline (11-04):** R-07, R-08, R-10, R-11, R-12, R-13, R-15 and R-16 are still open. R-04 and R-09 are partial.
- **Changes since baseline:** R-19 to R-23 are open and R-18 is partial.
- **Hero report (11-07):** everything is fixed except iPhone/WebKit verification, which now has a failing result (A-21).

### 3.4 Connections: projects, repos, client sites

| ID | Sev | Finding | Evidence | Action |
|---|---|---|---|---|
| A-25 | Med | **The live site is never tested after deploy.** The deploy job ends at `deploy-pages`, so a broken Pages config, a missing asset or a CDN problem would go unnoticed. | `ci.yml:45-57` | Add a `smoke` job after `deploy` that runs a small `@live` Playwright subset (`BASE_URL=https://julianbeta.github.io`): the home pages in both languages, the CV PDFs, RSS and the 404 page. |
| A-26 | Low | **External links are never checked.** All 10 project, repo and client URLs and LinkedIn return 200 today (2026-11-28), and the ES pages point to the same targets. Client sites can lapse, though (domains, Netlify). | `curl -L` on every URL; `profile.ts:257-362` | Add a weekly scheduled workflow (`on: schedule`) that runs `HEAD`/`GET` checks on every external `href` (allowing LinkedIn's 999 responses) and opens an issue when one fails. Keep it out of the deploy gate. |
| A-29 | Info | External links use `rel="me noopener"` with `target="_blank"`. The CV links have no `rel`/`target`, which is fine for a print page. Clients see the referrer, which is acceptable for a portfolio. | `Home.astro:100-140`, `CV.astro:169-173` | None. |

### 3.5 Mobile

There is no horizontal overflow on any page at 412px, 390px (iPhone) or 320px, in either language.

| ID | Sev | Lang | Finding | Evidence | Action |
|---|---|---|---|---|---|
| A-20 | **High** | EN+ES | **No navigation on phones.** Below 760px `.site-header nav { display: none }` and there is no menu button, so About, Experience, Projects, Collaborations, Blog and Contact can't be reached from the header. The footer has no Blog link. The nav tests are skipped on mobile instead of testing a mobile menu (R-11). | `global.css:86`; live audit: `navVisible=false`, `menuButton=false` on every page and width | Add a `<button aria-expanded aria-controls>` menu toggle (or a horizontally scrolling nav row, which needs no JS) and add Blog to the footer. Then remove the `test.skip(isMobile…)` at `home.spec.ts:59` and `collaborations.spec.ts:33`, and test the menu. |
| A-21 | Med | EN+ES | **Hero tips don't open when tapping on iOS.** Hover is disabled on touch (`Hero.astro:235`), so tips depend on `focusin`, and WebKit doesn't focus buttons or links on tap. Tapping the role switch or the CTAs leaves focus on `BODY` and shows no tip. The `h1` target (a focusable div) works. | WebKit iPhone 13 probe: role button → `active=BODY, shown=[]`; `h1` → `inspect-tip below` shown | Open the tip on `pointerup`/`click` for `pointerType === 'touch'` as well as on `focusin`, or call `el.focus()` on tap. Cover it in the WebKit project (A-15). |
| A-32 | Low | EN+ES | **The CV page is print-sized** (8.5in, two-column grid) and isn't responsive on phones. It's `noindex` and has the PDF next to it. | `CV.astro:88,124,151` | Optional: a single-column `@media screen and (max-width: 600px)` layout. |

### 3.6 Security and compliance

Good: HTTPS with HSTS, HTTP→HTTPS 301, no third-party requests (fonts bundled, icons inlined), no analytics,
cookies or storage, least-privilege CI permissions, and the deploy is gated on tests.

| ID | Sev | Finding | Evidence | Action |
|---|---|---|---|---|
| A-30 | **High** (decision) | **The mobile phone number is public.** `+57 300 682 2639` is rendered as a `tel:` link on `/cv/` and `/es/cv/`, embedded in both PDFs, and committed in the public repo (`profile.ts:14`, comment "CV only"). `noindex` keeps it out of search results but not away from scrapers, and `robots.txt` allows crawling. | Live `/cv/` HTML: `tel:+573006822639`; the PDF has the `tel:` URI | **Decide.** (a) Keep it (normal for a CV you hand out), but know it's harvestable. (b) Remove it from the web CV and keep it in PDFs you send privately. (c) Replace it with a LinkedIn or email contact. If you remove it, regenerate the PDFs (`npm run cv`). Git history keeps the old number unless rewritten, so treat that number as already public. |
| A-31 | Med | **The email is in plain text on every page** (footer + contact CTA, 1–2 `mailto:` per page). That's expected for a portfolio, but it gets spam. | Live audit `mailto` counts | Optional: use a dedicated contact alias, or a forwarding address that you can rotate. |
| A-33 | Med | **No Content-Security-Policy and no Referrer-Policy.** GitHub Pages sends only HSTS (no CSP, `X-Content-Type-Options`, `Referrer-Policy` or `Permissions-Policy`), and the pages have no `<meta http-equiv="Content-Security-Policy">` or `<meta name="referrer">`. The risk is low today (static, no third parties), but a CSP is cheap protection against future mistakes. | `curl -I` on the live site; live audit `csp=false`, `referrer=null` | Add a meta CSP to `Base.astro` and `CV.astro`: `default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'sha256-…'; base-uri 'self'; form-action 'none'; object-src 'none'`. Hash the inline scripts (`Hero.astro:39` plus the emitted module) or move them to files, and use Astro's `experimental.csp` if it's available in your version. Add `<meta name="referrer" content="strict-origin-when-cross-origin">`. Test: the meta is present and no CSP violations show in the console. (`frame-ancestors` can't be set from a meta tag; that's a Pages limitation, so accept it.) |
| A-34 | Low | **CI supply chain:** actions are pinned by tag, not SHA. There is no Dependabot, no `npm audit` step, no CodeQL and no `timeout-minutes`, and the Node version (22) exists only in CI (no `.nvmrc`/`engines`). | `ci.yml:22-57` | Pin each action to its commit SHA with a `# v4` comment. Add `.github/dependabot.yml` (npm + github-actions, weekly), an `npm audit --omit=dev --audit-level=high` step, `timeout-minutes: 15`, and `.nvmrc` with `22`. |
| A-35 | Low | **No privacy notice.** There is no tracking, so legal exposure is minimal. A one-line notice still answers GDPR and Colombian *Ley 1581 de 2012* expectations for people who email you. | — | Add a short bilingual "Privacy" line to the footer: no cookies, no analytics, and emails are used only to reply. |
| A-36 | Low | **Dependency advisories:** `astro` 7.4.4 (moderate: attribute injection via dynamic tag names, and an `@astrojs/node` image endpoint issue) and `fast-xml-parser` (low, quadratic CPU). Neither can be exploited here: the site is static, there are no dynamic tag names from user input, and it doesn't use `@astrojs/node`. They still fail an audit gate. | `npm audit` | `npm update` (astro → 7.4.13, plus the other outdated dev deps), then rebuild and test. |
| A-38 | Low | **Client consent is not recorded.** The collaborations section publishes client names, screenshots and live URLs (Gloria Norato, Laura Moth, Juan Pablo Huston). | `profile.ts:335-362`, `public/img/collab/` | Keep written consent from each client (an email is enough) and note it in the repo, for example `docs/consents.md` with only the date and scope. |
| A-37 | Low | **The working copy is in iCloud Drive.** Offloaded files hang `git` and reads (`read error while indexing astro.config.mjs: Operation canceled`), which can corrupt `.git` and causes slow, unreliable local builds. `JBLogos.zip` and `.DS_Store` sit at the root (not tracked). | This session | Move the clone outside iCloud (for example `~/Code/`), or mark the folder "Keep Downloaded". Add `.DS_Store` and `*.zip` to `.gitignore`. |

---

## 4. Action plan

Effort: **S** < 1 h, **M** = half a day, **L** = a day or more.

### Phase 1: Now (privacy and visitor-facing)
| # | Findings | Change | Effort | Proven by |
|---|---|---|---|---|
| 1 | A-30, A-31 | Decide on the phone and email. If removing the phone, edit `CV.astro:169`, run `npm run cv`, and commit the PDFs and manifest | S | `cv.spec.ts`: no `tel:` link on `/cv/` (if removed) |
| 2 | A-20 | Mobile menu or scrolling nav, plus Blog in the footer | M | Un-skip the mobile nav tests and add a menu-toggle test (EN + ES) |
| 3 | A-21, A-12 | Open the hero tip on tap; touch-specific hint text | S–M | New WebKit test: tapping the role switch shows the tip |
| 4 | A-01 | Bilingual 404 | S | 404 test asserts the ES copy and `lang` for `/es/…` misses |

### Phase 2: Next (make the suite catch these on its own)
| # | Findings | Change | Effort |
|---|---|---|---|
| 5 | A-15 | WebKit (iPhone 13) project in Playwright and CI | S |
| 6 | A-14, A-10, A-14b | Add `wcag22aa` to the axe tags, then fix the target sizes and section labels it flags | M |
| 7 | A-18, A-22 | Route list generated from `dist/` and compared to `pages.ts`; add the CV pages and 404 to the axe/SEO checks | M |
| 8 | A-19 | Add `>0` and expected-count guards to the 6 loops that could pass with nothing checked | S |
| 9 | A-25 | Post-deploy smoke job against the live site | M |
| 10 | A-33 | Meta CSP plus referrer, with a test | M |
| 11 | A-34, A-36 | SHA-pinned actions, Dependabot, audit step, `.nvmrc`, `npm update` | S |

### Phase 3: Later (polish)
| # | Findings | Change | Effort |
|---|---|---|---|
| 12 | A-26 | Weekly external-link check workflow | S |
| 13 | A-02, A-06, A-07 | Sitemap, `og:type=article` plus JSON-LD, full web manifest | M |
| 14 | A-04, A-05, A-08 | Localize the aria-labels, add `lang` to mixed-language items, fix the ES month format | S |
| 15 | A-11, A-13 | Locator text moved to the description instead of the accessible name; full reduced-motion coverage | M |
| 16 | A-23, A-24, A-27, A-28 | Remaining test hardening and flakiness fixes | M |
| 17 | A-03, A-32, A-35, A-38, A-37 | hreflang check, mobile CV layout, privacy line, client consents, move the repo out of iCloud | S each |

## 5. Reproduce
```bash
npm ci && npm run build && CI=1 npx playwright test          # 260 passed, 14 skipped
npm audit --omit=dev                                         # 2 advisories (A-36)
curl -sI https://julianbeta.github.io/ | grep -iE 'content-security|referrer|strict-transport'
curl -s https://julianbeta.github.io/cv/ | grep -o 'tel:[^"]*'   # A-30
curl -s -o /dev/null -w '%{http_code}\n' https://julianbeta.github.io/sitemap-index.xml  # 404 (A-02)
```
The live accessibility, mobile and WebKit checks came from a one-off Playwright script (axe with `wcag2a/aa`,
`wcag21a/aa`, `wcag22aa` and `best-practice`; Pixel 7, 320px and iPhone 13 contexts). Phase 2 items 5–8 turn
those checks into permanent tests.

---

## 6. Resolution (2026-11-28, same day)

All three phases were implemented, except the items the owner decided to keep as they are or that need the owner's
own action. Result: **608 passed, 52 skipped, 0 failed** on desktop Chromium, Pixel 7 and iPhone 13 (WebKit), stable
over two full runs with `failOnFlakyTests` on. `astro check`: 0 errors. `npm audit`: 0 vulnerabilities. The
`@live` smoke tests pass against the current live site. Not yet committed, so the new CI jobs haven't run on GitHub.

| ID | Outcome | What changed |
|---|---|---|
| A-01 | Fixed | 404 page shows English and Spanish, each block with its own `lang`; test for `/es/…` misses |
| A-02 | Fixed | `@astrojs/sitemap` (CV pages excluded), `Sitemap:` in robots.txt; test compares the sitemap to `tests/pages.ts` |
| A-03 | Fixed | Untranslated posts declare no other-language alternate; test checks every `translation` points to a published post |
| A-04 | Fixed | "Main"/"Stack"/"Email"/"Menu" localized; test: no English-only labels on any ES page |
| A-05 | Fixed | `lang` on English skills, role names and certification names on ES pages, and on the Spanish certification on EN |
| A-06 | Fixed | `og:type=article`, `article:*`, `og:locale:alternate`; `BlogPosting` and `Person` JSON-LD; tested per route |
| A-07 | Fixed | Manifest has `id`, `start_url`, `scope`, `lang`, `description` and the full name; tested |
| A-08 | Fixed | `tidyEsMonth` also strips "sept."'s period; unit-tested |
| A-10 | Fixed | 24px tap areas on the CV contact links (screen only; PDFs unchanged), 44px footer links; WCAG 2.2 now enforced |
| A-11 | Fixed | The locator is the `aria-description`; content stays the accessible name (tested). Inspect mode still starts on, by design |
| A-12, A-21 | Fixed | Tips open on tap (click) and close on a tap elsewhere; WebKit test fails on the old code and passes now |
| A-13 | Fixed | Reduced motion stops all animation and transitions site-wide and drops hover movement; tested on home and blog |
| A-14, A-14b | Fixed | `wcag22aa` in every axe scan; design-system table regions have unique names |
| A-15 | Fixed | `iphone` (WebKit) Playwright project, installed in CI |
| A-16, A-17, A-29 | No change needed | The reduced-motion scan is already documented in `quality.spec.ts` |
| A-18 | Fixed | CV pages and the 404 page added to the route checks; a test fails when a built route is missing from `tests/pages.ts` |
| A-19 | Fixed | Non-empty or exact-count guards before all six loops |
| A-20 | Fixed | Mobile **Menu** button (native popover: works without JS, Escape and tap outside close it, closes after a link); Blog link in the footer; mobile nav tests un-skipped |
| A-22 | Fixed | 404 test pins the language switch and the Spanish copy |
| A-23 | Fixed | Contrast table renders each pair; the test measures the rendered colors and checks the printed ratio agrees |
| A-24 | Fixed | Social card and structured data tests, RSS item count, robots.txt, keyboard order and skip link |
| A-25 | Fixed | `smoke` job after deploy runs `tests/live.spec.ts` (`@live`) against the deployed URL |
| A-26 | Fixed | `.github/workflows/links.yml` + `npm run links`: weekly, opens or updates one issue |
| A-27 | Fixed | CV PDF checks desktop-Chromium only, print media set before load; polled overflow reads; `failOnFlakyTests` in CI |
| A-28 | Fixed | Tests serve the build on port 4329 |
| A-30, A-31 | **Kept as is** | Owner's decision: phone and email stay published |
| A-32 | Fixed | One-column CV layout on phones (screen only); tested at 320px |
| A-33 | Fixed | Astro `security.csp` meta CSP (scripts and style blocks hash-locked, `style-src-attr 'unsafe-inline'`), referrer meta; the test fails on any CSP violation (it caught a blocked inline script during the work) |
| A-34 | Fixed | Actions pinned to SHAs, Dependabot (14-day cooldown), `npm audit --omit=dev --audit-level=high`, job timeouts, `.nvmrc`, `engines`, cached browsers |
| A-35 | Fixed | Bilingual privacy line in the footer; test also asserts no cookies or storage |
| A-36 | Fixed | astro 7.4.4 → 7.4.7, fast-xml-parser → 5.12.1 (releases at least two weeks old); `npm audit`: 0 |
| A-37 | Partly owner action | `.DS_Store` and `JBLogos.zip` were already gitignored (correction to section 3.6). Moving the clone out of iCloud is up to the owner |
| A-38 | Owner action | Keep each client's written consent on file |

Earlier review findings now closed: R-08, R-10, R-11, R-15, R-19, R-20 (`build-cv.mjs` stops its own server and refuses
a busy port), R-21, R-22.
