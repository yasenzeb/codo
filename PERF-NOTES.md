# Performance notes

Measured on a 390x844 mobile viewport, 4x CPU slowdown, Slow 3G (400 ms RTT / 400 kbps).

## Caching (vercel.json)

`/_next/static/**` and `/brand/**` are served with `max-age=31536000, immutable`.

**Rule: any file under `brand/` (or any other long-cached path) that changes must get a NEW
filename.** These paths are not content-hashed, so a returning visitor keeps the cached copy
for a year. If you must keep the name, purge the Vercel cache for that path.

`_next/static/**` filenames already carry content hashes, so replacing them is safe.

The cache headers live in `routes` with `continue: true`, not in the top-level `headers` block:
with the legacy `builds` configuration in this repo, top-level `headers` is ignored.

## What the landing page loads first

- One image preload: `brand/visor-portrait.webp` (the hero). It is the LCP element.
- No font preloads on purpose. Preloaded fonts (4 files, ~300 KB) starve the hero image on
  slow connections; the fonts arrive after CSS and swap in. Keep it that way unless you
  measure a CLS regression.
- Fonts are all woff2 with `font-display: swap`.

## Image sizes

Images are stored at roughly 2x their largest displayed size. Before replacing an image,
check its displayed size at 390 px and at 1440 px wide, and resize accordingly.
