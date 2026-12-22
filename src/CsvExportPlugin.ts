import { Plugin, Panel, TableBuilder, Action, BulkAction, ForbiddenError, t } from '@maxal_studio/kratosjs';
import { csvExporter } from './csvExporter';
import en from './lang/en';
import sq from './lang/sq';

/**
 * CSV Export plugin.
 *
 * Registers a CSV exporter and, via `TableBuilder.configureUsing()`, adds an
 * "Export" header button and an "Export selected" bulk action to every table in
 * the panel. Resources opt out with `table().exportable(false)`: no buttons, core refuses
 * `POST /:resource/export` for such a table (403 `export_disabled`), and the exporter refuses
 * to write its rows with the same answer when called directly.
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
		// A table that opted out is never written, whoever asks. Core 5.0 refuses it itself before
		// any exporter runs (POST /:resource/export); this check stays for code that calls the
		// exporter directly (panel.getExporter('csv')), with core's answer (its text, status and code)
		const exportable = (slug: string) => {
			const registered = panel.getResources().get(slug);
			return !!registered && panel.resourceTable(registered).isExportable();
		};
		panel.registerExporter('csv', (rows, columns, ctx) => {
			if (!exportable(ctx.resourceSlug)) {
				throw new ForbiddenError(t('core:export.disabled'), { code: 'export_disabled' });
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
