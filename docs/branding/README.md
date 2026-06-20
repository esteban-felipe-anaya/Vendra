# Vendra — Brand & Assets

**Vendra** — a premium, international, multi-vendor marketplace with delivery. The name evokes
*vendor* / *marketplace*. (Alternates considered: Mercato, Soko, Kartsy.)

## Logo

The mark is a **rounded-square** in brand indigo containing a white **"V"** whose right stroke
extends upward into an **arrow / swoosh** — fusing a shopping-bag "V" (commerce) with delivery
momentum (the arrow).

| Asset | File | Use |
|-------|------|-----|
| Primary mark (gradient) | [`logo-vendra-mark.svg`](logo-vendra-mark.svg) | App icon, favicon source, avatars |
| Monochrome mark | [`logo-vendra-mono.svg`](logo-vendra-mono.svg) | Single-color contexts (`currentColor`) |
| Wordmark | [`wordmark-vendra.svg`](wordmark-vendra.svg) | Headers, marketing |

Wordmark typeface: **Plus Jakarta Sans** (display) with **Inter** fallback.

## Palette (source of truth: [`design-tokens.json`](design-tokens.json))

- **Primary** indigo-violet `#5A31F4`
- **Accent** emerald `#10B981` (success / delivery)
- **Neutrals** slate scale `#F8FAFC → #020617`

The full palette, type scale, spacing, radii and shadows live in `design-tokens.json` and are the
single source of truth. Each client imports them:

- **web / admin** — `src/theme/tokens.ts` is generated from this file (see `docs/runbooks/tokens.md`);
  fed into the MUI `createTheme` palette.
- **mobile** — `lib/theme/tokens.dart` mirrors the same values; `ColorScheme.fromSeed(seedColor: Color(0xFF5A31F4))`.

## Export instructions (raster authoring not available in this environment)

The masters are SVG. Generate raster + platform icon sets from them:

### Web & Admin favicons
```bash
# requires: npm i -g sharp-cli  (or use https://realfavicongenerator.net with logo-vendra-mark.svg)
sharp -i docs/branding/logo-vendra-mark.svg -o web/public/favicon-16.png resize 16 16
sharp -i docs/branding/logo-vendra-mark.svg -o web/public/favicon-32.png resize 32 32
sharp -i docs/branding/logo-vendra-mark.svg -o web/public/apple-touch-icon.png resize 180 180
sharp -i docs/branding/logo-vendra-mark.svg -o web/public/icon-512.png resize 512 512
# favicon.ico (multi-size) via ImageMagick:
magick docs/branding/logo-vendra-mark.svg -define icon:auto-resize=16,32,48 web/app/favicon.ico
```
Repeat outputs into `admin/public/`.

### Flutter app icon + splash
1. Export a 1024×1024 PNG master and a transparent foreground:
   ```bash
   sharp -i docs/branding/logo-vendra-mark.svg -o mobile/assets/branding/icon-1024.png resize 1024 1024
   sharp -i docs/branding/logo-vendra-mono.svg -o mobile/assets/branding/icon-foreground.png resize 1024 1024
   ```
2. `mobile/pubspec.yaml` is pre-configured for `flutter_launcher_icons` (adaptive Android icon on
   indigo `#5A31F4`) and `flutter_native_splash`. Run:
   ```bash
   cd mobile && flutter pub get && dart run flutter_launcher_icons && dart run flutter_native_splash:create
   ```

> If `sharp`/`magick` are unavailable, upload `logo-vendra-mark.svg` to realfavicongenerator.net
> (web/admin) and appicon.co (Flutter) and drop the outputs into the paths above.
