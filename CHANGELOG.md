# Changelog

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
