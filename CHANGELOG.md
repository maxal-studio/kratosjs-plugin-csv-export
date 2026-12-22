# Changelog

## 5.0.0

For KratosJs 5 (`@maxal_studio/kratosjs` `^5.0.0`). For KratosJs 4, stay on `4.x`.

### Action needed

- Upgrade `@maxal_studio/kratosjs` to `^5.0.0` together with this plugin
  (`@maxal_studio/kratosjs-react` `^5.0.0` is an optional peer: the plugin has no client part).
- With the permissions plugin 5.0, roles export with the resource's `export: true` grant;
  naming `exportCsv` / `exportCsvSelected` in a role's `actions` no longer grants them.
  (Gamnoid #12)
- The `csv` exporter refuses a `resourceSlug` that is not a resource of the panel (`403`): code
  that called `panel.getExporter('csv')` for rows of its own must use `csvExporter` directly.

### Security

- A table with `table().exportable(false)` cannot be exported at all: the exporter answers `403
  export_disabled`. Before, only the buttons were gone, and a direct `POST /:resource/export
  { format: 'csv' }` still downloaded the rows. (Gamnoid #12) Core 5.0 refuses such a table
  itself before any exporter runs; the exporter keeps its check for direct calls, with core's
  text (`core:export.disabled`; the plugin's `csv-export:errors.export_disabled` key is gone).

## 4.0.0

For KratosJs 4 (`@maxal_studio/kratosjs` `^4.0.0`). For KratosJs 3, stay on `3.x`.

### License

- MIT (was ISC), with a `LICENSE` file in the package.

### Action needed

- Upgrade `@maxal_studio/kratosjs` to `^4.0.0` together with this plugin.

### Security

- Text cells that a spreadsheet would run as a formula (starting with `=`, `+`, `-`, `@`, a tab or a carriage return) are prefixed with `'`. Before, a value such as `=HYPERLINK(...)` typed into a record ran when staff opened the export in Excel, Sheets or LibreOffice. Numbers and numeric text are unchanged. The check also catches formulas behind leading spaces (including non-breaking and other Unicode spaces) and the full-width signs `＝ ＋ － ＠`.
- Fields containing `;` or a tab are quoted too, so a spreadsheet that detects `;` or tab as the delimiter reads each value as one cell.

### Changed

- `vitest` is a declared devDependency, so `npm test` works on a fresh clone.
