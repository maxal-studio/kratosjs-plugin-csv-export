# Changelog

## 4.0.0

For KratosJs 4 (`@maxal_studio/kratosjs` `^4.0.0`). For KratosJs 3, stay on `3.x`.

### Action needed

- Upgrade `@maxal_studio/kratosjs` to `^4.0.0` together with this plugin.

### Security

- Text cells that a spreadsheet would run as a formula (starting with `=`, `+`, `-`, `@`, a tab or a carriage return) are prefixed with `'`. Before, a value such as `=HYPERLINK(...)` typed into a record ran when staff opened the export in Excel, Sheets or LibreOffice. Numbers and numeric text are unchanged.

### Changed

- `vitest` is a declared devDependency, so `npm test` works on a fresh clone.
