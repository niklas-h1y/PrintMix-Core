# PrintMix Core — Product & Feature Roadmap

> **Purpose:** This document is the implementation plan for turning the current unified editor UI into a dependable, production-ready PrintMix application.
>
> **Product rule:** Keep Design, Data, and Print capabilities inside **one unified studio**. They are tools and panels within the same document workflow—not separate applications or separate studios.

## 1. Product direction

PrintMix Core is a local-first authoring tool for creating print-ready educational materials and other data-driven print products.

The user should be able to:

1. Create a document and add pages.
2. Design each page with editable text, shapes, images, tables, and layouts.
3. Build or import structured data in spreadsheet-style tables.
4. Insert PrintMix values into page content and bind them to data columns or generated values.
5. Preview individual records or a complete batch of personalized pages.
6. Validate the document and export accurate, print-ready files.

### Supported delivery targets

- Installable Progressive Web App (PWA).
- Windows desktop application (Tauri; installer packages such as MSI/NSIS).
- **No Android APK target.**

### Product principles

- One document model shared by the canvas, tables, variable system, preview, and export.
- Changes to linked data should update every place where that data is used.
- Editing should be predictable: undo, redo, autosave, and recovery are core capabilities.
- Print output must be measured and validated, not merely a screenshot of the editor.
- Local projects must remain usable offline. Cloud sync is not a prerequisite for the first production release.

---

## 2. Current baseline

The current repository contains the unified editor shell and initial interaction prototype:

- One workspace with ribbon tabs for Home, Insert, Layout, Design, Data, and Print.
- Page list and a central worksheet canvas.
- Editable page title and subtitle.
- Sample spreadsheet-style data, including an embedded editable table.
- Initial PrintMix placeholder tokens.
- Basic page creation, local save/restore, and JSON project export.
- PWA and Tauri project foundations.

These are **UI foundations**, not completed production features. The sample table, placeholder tokens, and basic save/export flows must be replaced or extended by the functional systems below.

---

## 3. Feature roadmap

Priority key:

- **P0 — Core:** required before the application can be considered a dependable editor.
- **P1 — Production:** required for practical day-to-day authoring and print workflows.
- **P2 — Expansion:** valuable capabilities after the core workflow is stable.

### Phase 0 — Engineering foundation and reliability (P0)

#### 0.1 Application stability
- Resolve all TypeScript, lint, runtime, and build errors.
- Add a consistent error boundary and user-facing error states.
- Add loading, empty, success, and failure states to important operations.
- Prevent accidental data loss when an operation fails or the app closes.
- Keep the main branch buildable and deployable after every change.

**Acceptance criteria**
- Production build completes without errors.
- No blank-screen failures on initial load or when opening a saved project.
- Invalid or damaged project data produces a recoverable error rather than crashing the editor.

#### 0.2 Code and module structure
- Split the current large editor component into focused modules.
- Establish typed models for documents, pages, elements, tables, variables, and export settings.
- Separate UI state from persistent document state.
- Centralize document mutations so canvas, data grid, preview, and export use the same source of truth.

**Acceptance criteria**
- Each major feature can be developed and tested without duplicating document state.
- Shared types are used across editor, persistence, and export code.

#### 0.3 Automated quality checks
- Add unit tests for document operations and data transformations.
- Add component tests for critical editing controls.
- Add end-to-end tests for create, edit, save, reopen, and export workflows.
- Run checks in GitHub Actions for pushes to `main`.

**Acceptance criteria**
- Core workflows have automated regression coverage.
- A failed check blocks release/deployment.

### Phase 1 — Real document engine (P0)

#### 1.1 Document and page model
- Create a versioned project schema.
- Support multiple pages with stable IDs, names, order, and page settings.
- Add page duplication, deletion, rename, and reorder.
- Add document-level metadata and default page settings.
- Support common page formats: A4, A5, Letter, Legal, and custom dimensions.
- Store units consistently and convert between millimetres, points, and pixels.

#### 1.2 Canvas element model
Support independent, selectable page elements:
- Text boxes.
- Shapes and lines.
- Images.
- Tables.
- Variable/text fields.
- Grouped elements.

Each element should have:
- Stable ID and type.
- Position and dimensions.
- Rotation and stacking order.
- Style and formatting properties.
- Optional data binding.
- Lock/visibility state where applicable.

#### 1.3 Direct manipulation
- Select, move, resize, and rotate elements.
- Show selection handles, alignment guides, and snapping.
- Support multi-select, duplicate, delete, copy, and paste.
- Add layer ordering (bring forward/send backward).
- Add keyboard shortcuts and context menus.
- Add zoom-to-fit and predictable canvas navigation.

**Acceptance criteria**
- Elements can be placed and edited independently.
- Element positions remain consistent when changing zoom.
- Selection and manipulation do not modify unrelated elements.

### Phase 2 — Editing experience and layout tools (P0/P1)

#### 2.1 Text editing
- Add text boxes that can be positioned and resized.
- Support font family, size, weight, color, alignment, line spacing, and text decoration.
- Support text wrapping and overflow indicators.
- Add paragraph and list formatting.
- Keep text editing separate from element positioning.

#### 2.2 Shapes and styling
- Add rectangles, circles, lines, and basic polygons.
- Support fill, border, opacity, and corner radius.
- Add reusable style presets.
- Support element duplication and style copying.

#### 2.3 Images and assets
- Import images from the local device.
- Support PNG, JPEG, and WebP initially.
- Add crop, fit, contain, and basic positioning controls.
- Track assets inside the project so files are not lost when the project is moved.
- Show missing-asset warnings.

#### 2.4 Templates and reusable components
- Create a starter template library for worksheets, flashcards, labels, certificates, and classroom resources.
- Allow saving a page or group of elements as a reusable component.
- Allow applying a template without overwriting existing project content.

**Acceptance criteria**
- A user can create a complete page without editing raw HTML or JSON.
- Imported assets remain available after closing and reopening the project.

### Phase 3 — Spreadsheet and data engine (P0)

#### 3.1 Real table editor
- Replace the sample-only grid with editable tables in the document model.
- Add, rename, delete, and reorder columns.
- Add, edit, delete, and reorder rows.
- Support cell selection, multi-cell paste, fill down, and keyboard navigation.
- Add column types: text, number, date, boolean, and formula.
- Add sorting and filtering.
- Support multiple named tables per document.

#### 3.2 Spreadsheet formulas
Implement formulas in stages:
1. Basic arithmetic and cell references.
2. Common functions such as SUM, AVERAGE, MIN, MAX, COUNT, and IF.
3. Relative and absolute references.
4. Formula error handling and circular-reference detection.
5. Cross-table references and additional functions based on user need.

- Display formula input and calculated values separately.
- Recalculate dependent cells when source values change.
- Clearly indicate invalid formulas and errors.

#### 3.3 Data import and export
- Import CSV files.
- Import XLSX workbooks.
- Provide a column-mapping and type-detection step.
- Export selected tables to CSV and XLSX.
- Validate imported rows and report malformed data.

#### 3.4 Data-to-design linking
- Insert a table onto a page as a visual element.
- Choose which table and columns the visual table displays.
- Allow formatting the visual table independently of the underlying data.
- Keep visual table content synchronized with its source table.

**Acceptance criteria**
- Editing a source cell updates every linked visual representation.
- Imported data can be edited and exported without silent row or column loss.
- Formula results are deterministic and covered by tests.

### Phase 4 — PrintMix Values and variable engine (P0)

This is a central differentiator of PrintMix and must be a real data-binding system, not a collection of decorative placeholder chips.

#### 4.1 Variable registry
- Define built-in variables such as current date, page number, document name, and record number.
- Allow users to create custom variables.
- Allow variables to reference table columns.
- Define variable types, default values, formatting, and fallback behavior.
- Show available variables in an insert/bind panel.

#### 4.2 Bind variables to elements
- Insert a variable into text.
- Bind a text box to a variable or expression.
- Bind table cells and other supported elements to data.
- Preview resolved values in the canvas.
- Show a clear warning when a variable is missing or cannot be resolved.

#### 4.3 Derived and randomized values
- Support expressions based on source columns.
- Add controlled random values with explicit ranges or allowed-value lists.
- Support seeded generation so a batch can be reproduced.
- Keep answer keys and dependent values linked to the same generated record.
- Avoid changing generated values unexpectedly when the document is reopened.

#### 4.4 Batch generation
- Generate one output per selected data row.
- Generate a chosen number of variants from a template.
- Preview a specific record and move between records.
- Choose which records are included in a batch.
- Support paired outputs, such as student worksheet and answer key.
- Report unresolved variables before generation.

**Acceptance criteria**
- A single template can produce multiple distinct, correctly populated outputs.
- The same record produces the same output when regenerated with the same saved generation settings.
- Missing variables are detected before final export.

### Phase 5 — Print production and export (P0/P1)

#### 5.1 Page setup and preflight
- Configure page size, orientation, margins, bleed, and safe area.
- Add measurement guides and print boundary overlays.
- Validate elements that extend beyond page boundaries.
- Warn about low-resolution images and missing fonts where detectable.
- Show a preflight summary before export.

#### 5.2 Print preview
- Preview the exact output page dimensions.
- Preview all pages and generated records.
- Support single-page and multi-page navigation.
- Include optional trim, bleed, and registration marks where appropriate.
- Ensure editor-only guides and controls never appear in exported output.

#### 5.3 PDF export
- Generate print-ready PDF from the document model.
- Preserve page dimensions and element positioning.
- Embed fonts where licensing and technical support allow.
- Preserve vector text and shapes where possible.
- Support selectable output ranges and batch generation.
- Add PDF validation tests for page count, page size, and content bounds.

#### 5.4 Additional output formats
- Export page previews to PNG.
- Export project data to JSON.
- Add print-specific imposition or sheet-layout features only after standard PDF export is reliable.

**Acceptance criteria**
- PDF page size matches the selected document size.
- Exported content matches the print preview.
- No editor chrome, selection handles, or guides appear unless explicitly requested.
- Export errors are reported clearly and do not corrupt the project.

### Phase 6 — Project persistence and file management (P0)

#### 6.1 Autosave and recovery
- Add debounced autosave.
- Track saved and unsaved state accurately.
- Add recovery after refresh, crash, or unexpected close.
- Add project versioning and schema migrations.
- Warn before destructive actions.

#### 6.2 Project files
- Define a portable PrintMix project format.
- Package document data and required assets together.
- Support open, save, save as, duplicate, and rename.
- Validate files before loading.
- Keep JSON export available for interoperability and debugging.

#### 6.3 Undo and redo
- Implement a document command/history system.
- Cover text edits, element operations, table edits, page operations, and formatting.
- Group rapid typing into sensible history entries.
- Restore both document content and selection context where practical.

**Acceptance criteria**
- Projects reopen with their pages, tables, variables, assets, and settings intact.
- Undo/redo reliably reverses and reapplies supported operations.
- Autosave never marks a project saved before the write succeeds.

### Phase 7 — PWA and Windows desktop delivery (P1)

#### 7.1 PWA
- Verify installability and app metadata.
- Cache the application shell and required static assets.
- Provide a clear offline state.
- Ensure projects remain available offline.
- Handle service-worker updates without losing unsaved work.

#### 7.2 Windows application
- Complete Tauri integration for file open/save dialogs.
- Add native project file handling.
- Configure application identity, icon, version, and installer metadata.
- Build and test Windows installer packages.
- Verify upgrades and existing-project compatibility.

#### 7.3 Shared behavior
- Keep document behavior consistent between browser and Windows app.
- Use platform-specific capabilities only behind a shared application interface.
- Do not introduce an Android build target.

**Acceptance criteria**
- PWA can be installed and used offline for supported workflows.
- Windows installer installs, launches, upgrades, and opens/saves project files.
- Both delivery targets pass the same core document workflow tests.

### Phase 8 — Professional workflow and usability (P1/P2)

- Add searchable template and asset libraries.
- Add recent projects and project start screen.
- Add contextual help and first-run onboarding.
- Add accessible labels, keyboard navigation, and visible focus states.
- Improve small-window and high-DPI behavior.
- Add localization infrastructure.
- Add configurable defaults and preferences.
- Add optional cloud sync or collaboration only after local-first workflows are stable and privacy/security requirements are defined.

**Acceptance criteria**
- Core workflows are discoverable without documentation.
- Essential editing operations are keyboard-accessible.
- The editor remains usable at supported desktop window sizes.

---

## 4. Recommended implementation order

The order below minimizes rework by building shared foundations before dependent features.

| Order | Milestone | Main deliverable | Priority |
|---:|---|---|---|
| 1 | Stability and architecture | Reliable build, typed models, modular code, tests | P0 |
| 2 | Document engine | Versioned document/page/element model | P0 |
| 3 | Canvas editing | Select, move, resize, text, shapes, images | P0 |
| 4 | Persistence and history | Project files, autosave, recovery, undo/redo | P0 |
| 5 | Data engine | Tables, imports, formulas, linked visual tables | P0 |
| 6 | PrintMix Values | Variables, bindings, expressions, batch generation | P0 |
| 7 | Print production | Preflight, preview, reliable PDF export | P0 |
| 8 | Delivery hardening | PWA offline behavior and Windows installers | P1 |
| 9 | Workflow expansion | Templates, advanced layout, accessibility, polish | P1/P2 |

**Important dependency:** Batch generation depends on the document model, data engine, and variable engine. Production PDF export depends on the same document model used by the editor. These should not be implemented as disconnected features.

---

## 5. Definition of done for every feature

A feature is not complete merely because its button or panel appears in the UI. Each feature must:

1. Work with real document data—not hard-coded sample-only behavior.
2. Persist correctly and survive closing/reopening the project.
3. Integrate with undo/redo where it changes document content.
4. Handle invalid input and failure states.
5. Work with the shared document model.
6. Have appropriate automated tests.
7. Be usable in both supported delivery targets, or clearly identify a justified platform limitation.
8. Pass the production build and relevant CI checks.

---

## 6. Explicitly out of scope until the core is stable

- Separate Design Studio, Data Studio, and Print Studio applications or navigation modes.
- Android APK development.
- Mandatory accounts, cloud storage, or subscription infrastructure.
- Real-time multi-user collaboration.
- AI-generated content or layouts.
- Advanced commercial print imposition workflows.

These can be evaluated later, but must not delay the core authoring, data-binding, batch-generation, and PDF workflow.

---

## 7. First implementation sprint

Start with the following concrete tasks:

- [ ] Inspect and stabilize the current main-branch build.
- [ ] Create typed document, page, element, table, and variable models.
- [ ] Move document state and mutations out of the main UI component.
- [ ] Add document schema versioning and migration entry point.
- [ ] Add tests for creating, updating, deleting, and serializing pages and tables.
- [ ] Implement reliable autosave and project recovery.
- [ ] Wire undo/redo buttons to a real history system.
- [ ] Preserve the current unified UI while replacing sample-only interactions with real editor operations.

**Sprint exit condition:** The existing unified UI edits a versioned document model that can be saved, reopened, and tested without losing pages or table data. Only then should advanced canvas and spreadsheet functionality be layered on top.
