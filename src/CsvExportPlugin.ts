import { Plugin, Panel, TableBuilder, Action, BulkAction, ForbiddenError, t } from '@maxal_studio/kratosjs';
import { csvExporter } from './csvExporter';
import en from './lang/en';
import sq from './lang/sq';

/**
 * CSV Export plugin.
 *
 * Registers a CSV exporter and, via `TableBuilder.configureUsing()`, adds an
 * "Export" header button and an "Export selected" bulk action to every table in
 * the panel. Resources opt out with `table().exportable(false)`: no buttons, and the
 * exporter refuses to write such a table's rows (403 `export_disabled`), so a direct
 * `POST /:resource/export` cannot export it either.
 *
 * Both actions export to `csv` (`exportsTo('csv')`): with the permissions plugin a role
 * needs the resource's `export` grant to see and run them.
 *
 * Backend-only: it relies on the core header-action + download-action support,
 * so no client bundle is required.
 */
export class CsvExportPlugin extends Plugin {
	getName(): string {
		return 'csv-export';
	}

	register(panel: Panel): void {
		panel.registerTranslations('csv-export', { en, sq });
		// A table that opted out is never written, whoever asks
		const exportable = (slug: string) => {
			const registered = panel.getResources().get(slug);
			return !!registered && panel.resourceTable(registered).isExportable();
		};
		panel.registerExporter('csv', (rows, columns, ctx) => {
			if (!exportable(ctx.resourceSlug)) {
				throw new ForbiddenError(t('csv-export:errors.export_disabled'), { code: 'export_disabled' });
			}
			return csvExporter(rows, columns, ctx);
		});

		TableBuilder.configureUsing(table => {
			if (!table.isExportable()) {
				return;
			}

			const alreadyAdded = table.getHeaderActions().some(action => action.getName() === 'exportCsv');
			if (alreadyAdded) {
				return;
			}

			table.headerActions([
				...table.getHeaderActions(),
				Action.make('exportCsv').label(t('csv-export:action.export')).icon('Download').exportsTo('csv'),
			]);

			table.bulkActions([
				...table.getBulkActions(),
				BulkAction.make('exportCsvSelected')
					.label(t('csv-export:action.export_selected'))
					.icon('Download')
					.exportsTo('csv'),
			]);
		});
	}
}
