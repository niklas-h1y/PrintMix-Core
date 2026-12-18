# PrintMix Core

PrintMix is a professional, local-first workspace for creating classroom materials and print products. It combines a slide-oriented design canvas, spreadsheet-style data editing, and purpose-built print production tools.

## Product experience

- **Design Studio:** PowerPoint-inspired pages, layouts, text, shapes, images and reusable elements.
- **Data Studio:** Excel-inspired editable grids for structured content, bulk changes and future variable-driven generation.
- **Print Studio:** page sizes, margins, bleed/safe-area guides, print preview and production export.
- **MixValues:** planned structured variables for generating differentiated copies and paired answer keys.

## Delivery targets

One shared React + TypeScript application is delivered as:
- An installable Progressive Web App (PWA), with an offline-capable app shell.
- A Windows desktop application packaged with Tauri 2. No Android APK target.

## Development

Requires Node.js 20+ and Rust (for the Windows desktop build).

```bash
npm install
npm run dev
```

Build the PWA:

```bash
npm run build
npm run preview
```

Build the Windows application (on Windows, with the Tauri prerequisites installed):

```bash
npm run desktop:dev
npm run desktop:build
```

## Architecture

- `src/App.tsx` — editor shell and initial interaction model.
- `src/styles.css` — design system and responsive workspace.
- `src/main.tsx` — application bootstrap and service-worker registration.
- `src-tauri/` — Tauri desktop wrapper.
- `public/` — PWA manifest and offline service worker.

The first milestone is the working editor foundation. Document persistence, full slide editing, spreadsheet formulas, MixValues generation and production-grade PDF export are planned as separate modules.

## License

Not yet specified.
