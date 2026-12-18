# @maxal_studio/kratosjs-plugin-csv-export

Adds an **Export CSV** button to every table in a KratosJs admin panel, so any
resource list can be downloaded as a CSV file. Works on both MongoDB and SQL.

## Install

```bash
npm install @maxal_studio/kratosjs-plugin-csv-export
```

Version 4 needs `@maxal_studio/kratosjs` `^4.0.0`. For KratosJs 3, install
`@maxal_studio/kratosjs-plugin-csv-export@3`.

## Register

**Server** (`src/index.ts`):

```ts
import { CsvExportPlugin } from "@maxal_studio/kratosjs-plugin-csv-export";

Panel.make("admin")
  // ...
  .plugins([new CsvExportPlugin()]);
```

The export button appears on every resource table automatically. This is a server-only
plugin (no client entry). Resources opt out with `table().exportable(false)`.

The file has the table's columns. Text that Excel, Sheets or LibreOffice would run as a
formula (starting with `=`, `+`, `-`, `@`, a tab or a carriage return) is prefixed with `'`
so it opens as plain text, also behind leading spaces and in full-width form (`＝ ＋ － ＠`);
fields with `,`, `;` or a tab are quoted; numbers are written as they are.

## License

[MIT](./LICENSE)
