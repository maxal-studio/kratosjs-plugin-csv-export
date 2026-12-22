# @maxal_studio/kratosjs-plugin-csv-export

Adds an **Export CSV** button to every table in a KratosJs admin panel, so any
resource list can be downloaded as a CSV file. Works on both MongoDB and SQL.

## Install

```bash
npm install @maxal_studio/kratosjs-plugin-csv-export
```

Version 5 needs `@maxal_studio/kratosjs` `^5.0.0` (and, as an optional peer, the matching
`@maxal_studio/kratosjs-react` `^5.0.0`). For KratosJs 4, install
`@maxal_studio/kratosjs-plugin-csv-export@4`.

## Register

**Server** (`src/index.ts`):

```ts
import { CsvExportPlugin } from "@maxal_studio/kratosjs-plugin-csv-export";

Panel.make("admin")
  // ...
  .plugins([new CsvExportPlugin()]);
```

The export button appears on every resource table automatically. This is a server-only
plugin (no client entry).

## Who can export

- **Per table:** `table().exportable(false)` removes the buttons, and a direct
  `POST /:resource/export` of that table answers `403 export_disabled` (core 5.0 refuses it
  before any exporter runs). The exporter refuses that table's rows with the same answer when
  code calls it directly (`panel.getExporter('csv')`).
- **Per role:** the **Export** (`exportCsv`) and **Export selected** (`exportCsvSelected`)
  actions export to `csv` (`exportsTo('csv')`). With the
  [permissions plugin](https://www.npmjs.com/package/@maxal_studio/kratosjs-plugin-permissions)
  (5.0) a role sees and runs them only with the resource's `export: true` grant; the rows follow
  the role's columns. Without a permissions plugin every signed-in user who can open the table
  can export it.
- "Export selected" exports only the selected records the user may open: a record the
  resource's `scope` or find hooks keep from the user is left out, and core answers `403` when
  the panel's data filter (the permissions plugin) refuses one of them.
- The `csv` exporter writes only resources of the panel: `panel.getExporter('csv')` called with
  a `resourceSlug` that is not a registered resource answers `403` as well.

The file has the table's columns. Text that Excel, Sheets or LibreOffice would run as a
formula (starting with `=`, `+`, `-`, `@`, a tab or a carriage return) is prefixed with `'`
so it opens as plain text, also behind leading spaces and in full-width form (`＝ ＋ － ＠`);
fields with `,`, `;` or a tab are quoted; numbers are written as they are.

## License

[MIT](./LICENSE)
