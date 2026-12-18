# PrintMix Core

A lightweight, browser-first workspace for creating professional classroom materials: tests, worksheets, quizzes and presentations.

## Product direction

PrintMix is one focused application, not a collection of separate Office-style apps. The editor will be built specifically for printable teaching materials.

### Core principles

- **PWA first:** usable on phones, tablets and desktop browsers.
- **Own, maintainable codebase:** small dependencies and clear domain models.
- **One editor:** text, shapes, tables and teacher-focused elements live together on a page.
- **Print is a first-class feature:** reliable page layout and print preview.
- **MixValues:** template variables are stored as structured data and regenerated for each printed copy. Generated answer keys stay paired with their versions.
- **Local-first foundation:** documents are stored in the browser; no account is required for the initial version.

## Development

Requires Node.js 20+ and pnpm.

```bash
pnpm install
pnpm dev
```

## Status

The repository is the clean foundation for PrintMix Core. The initial milestone establishes the PWA shell and a small, testable application structure. Editing, document persistence, print generation and MixValues will be added as independent modules.

## License

Not yet specified.
