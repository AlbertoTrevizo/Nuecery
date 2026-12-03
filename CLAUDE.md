# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Single-page marketing site for Nuecery (a pecan/nut seller), built with Astro 4. The site copy is in Spanish; keep new content in Spanish.

## Commands

- `npm run dev`: dev server (Astro dev toolbar is disabled in `astro.config.mjs`)
- `npm run build`: static build to `dist/` (gitignored)
- `npm run preview`: serve the built `dist/`

There are no tests, linter, or formatter configured.

## Architecture

- `src/pages/index.astro` is the only page. It owns the `<head>` (Google Fonts Karla, display font preload, share previews, global stylesheet, favicon) and the hero section, then composes `Header`, `Presentations`, `Kitchen`, `Locations`, `Contact`, `Footer`. Icons render through `Icon.astro`, using inline SVG paths from Font Awesome Free 5.15.4 in `src/icons.ts`, without an external icon stylesheet.
- Products and points of sale come from a Google Sheet (owned by the store owner), read at build time by `loadSheet` in `src/sheets.ts`. The tabs are published as TSV, and their URLs are `SHEET_PRODUCTOS` and `SHEET_PUNTOS` in `src/consts.ts`. Columns are `nombre, descripcion, presentaciones (comma-separated), precios (comma-separated, shown when present and paired by position with presentaciones), foto, activo` and `nombre, direccion, mapa, foto, activo`. Rows with `activo = no` are hidden. If the sheet can't be read, the build fails on purpose, so the previous deploy stays live.
  - `foto` is either a filename in `src/assets/images/` (optimized through `<Image>`) or a URL (Drive share links are rewritten, rendered with a plain `<img>` and never fetched at build). An empty or unknown value falls back to the logo.
  - The points-of-sale map (Leaflet + OpenStreetMap, in `Locations.astro`) gets each pin's coordinates at build time from the `mapa` Google Maps link (`mapCoords` follows the short-link redirect). A point whose coordinates can't be found is left off the map with a warning, not a build failure.
  - Leaflet and its CSS load lazily when the map is within 400px of the viewport. On mobile, one finger scrolls the page and two fingers control the map.
  - Content changes go live when Netlify rebuilds, which the "Publicar web" menu in the sheet triggers through a Netlify build hook (Apps Script).
  - Recipe photos (`ideas` in `Kitchen.astro`) and ordering steps (`steps` in `Contact.astro`) are still hardcoded.
  - Kitchen recommendations depend on exact active product names in the sheet: Repostería → Nuez Granillo, Smoothies → Nuez Corazón, Ensaladas → Nuez Pedacería. A renamed or inactive product hides its recommendation. Product and kitchen order links share `orderLink` in `src/consts.ts`.
- WhatsApp and Instagram URLs live in `src/consts.ts`. Import them from there instead of hardcoding.
- Nav links in `Header.astro` point to section ids (`#presentaciones`, `#cocina`, `#puntos-venta`, `#contacto`), so keep them in sync when renaming sections.

## Styling

- Global styles are in `public/styles/styles.css`, served as a static file and linked from `index.astro`, not imported through Astro. It holds the palette and font CSS variables (`--beige`, `--rosa`, `--ciruela`, `--terracota-oscuro`, `--display`, `--body` and others), base typography, and the shared `.container`, `.section`, `.section-head`, `.btn` and `.btn-outline` classes. Use the variables instead of raw hex values.
- `--terracota-oscuro` is for buttons and small text. The lighter `--terracota` and `--caramelo` don't have enough contrast on beige for body text.
- Display font is `Catchy Mager` (`public/fonts/Catchy.woff2`, with `Catchy.ttf` as fallback, one weight) for headings. Body is Karla.
- Each component has a scoped `<style>` block for its own layout.

## Images

- Photos live in `src/assets/images/` and render through `astro:assets` `<Image>`, which outputs resized WebP at build time. The originals are 1 to 4 MB, so always pass `width` (and `widths`/`sizes`). Without `width`, Astro also ships the full-size original.
- Only the logo stays in `public/images/nuecery-logo.png`, because it's also the favicon.
