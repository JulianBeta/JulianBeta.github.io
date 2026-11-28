// Inline scripts that must run before first paint. Astro doesn't hash `is:inline` scripts for the CSP,
// so astro.config.mjs hashes these exact strings: change one here and its hash follows.

/** Marks the page as JS-capable before it renders, so `.needs-js` controls don't flash in or out. */
export const JS_CLASS = "document.documentElement.classList.add('js');";
