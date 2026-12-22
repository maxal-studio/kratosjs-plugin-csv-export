import { afterEach, describe, expect, it } from 'vitest';
import { BaseResource, FormBuilder, Panel, TableBuilder, TextColumn, TextInput, t } from '@maxal_studio/kratosjs';
import { CsvExportPlugin } from './CsvExportPlugin';

/**
 * Gamnoid #12: export per table and per role. Per table: `table().exportable(false)` must
 * keep a table from being exported, not only hide the buttons (core's export route exports
 * any table to a format that has an exporter). Per role: the plugin's actions export to
 * `csv` (`exportsTo('csv')`), which is what the permissions plugin grants with a resource's
 * `export` permission (5.0).
 */
class Orders extends BaseResource {
	static slug = 'orders';
	static entity = {};
	static form() {
		return FormBuilder.make().schema([TextInput.make('title')]);
	}
	static table() {
		return TableBuilder.make().columns([TextColumn.make('title')]);
	}
}

class Secrets extends BaseResource {
	static slug = 'secrets';
	static entity = {};
	static form() {
		return FormBuilder.make().schema([TextInput.make('value')]);
	}
	static table() {
		return TableBuilder.make()
			.columns([TextColumn.make('value')])
			.exportable(false);
	}
}

function panelWithPlugin() {
	const panel = Panel.make('admin').resources([Orders, Secrets] as any);
	new CsvExportPlugin().register(panel);
	return panel;
}

const table = (panel: Panel, slug: string) => panel.resourceTable(panel.getResources().get(slug)!).toJSON() as any;
const columns = [{ type: 'text', name: 'title', label: 'Title' }] as any;

afterEach(() => {
	TableBuilder.clearConfigurations();
});

describe('exportable(false)', () => {
	it('adds no export buttons to that table', () => {
		const panel = panelWithPlugin();
		const secrets = table(panel, 'secrets');
		expect([...(secrets.headerActions ?? []), ...(secrets.bulkActions ?? [])]).toEqual([]);
	});

	it("refuses to write that table's rows (a direct POST /secrets/export)", () => {
		const panel = panelWithPlugin();
		const exporter = panel.getExporter('csv')!;
		expect(() => exporter([{ value: 'x' }], columns, { resourceSlug: 'secrets', resourceLabel: 'Secret' })).toThrow(
			expect.objectContaining({ status: 403, code: 'export_disabled' }),
		);
	});

	// Core 5.0 refuses such a table itself before any exporter runs (POST /:resource/export,
	// 403 export_disabled). The plugin keeps its check for code that calls the exporter
	// directly (panel.getExporter('csv')), with core's answer: same status, code and text
	it('refuses with the answer core gives (same status, code and text)', () => {
		const panel = panelWithPlugin();
		let refused: any;
		try {
			panel.getExporter('csv')!([{ value: 'x' }], columns, { resourceSlug: 'secrets', resourceLabel: 'Secret' });
		} catch (error) {
			refused = error;
		}
		expect(refused).toMatchObject({ status: 403, code: 'export_disabled' });
		expect(refused.message).toBe(t('core:export.disabled'));
	});

	it('refuses a resource the panel does not know', () => {
		const panel = panelWithPlugin();
		const exporter = panel.getExporter('csv')!;
		expect(() => exporter([], columns, { resourceSlug: 'ghost', resourceLabel: 'Ghost' })).toThrow(
			expect.objectContaining({ status: 403 }),
		);
	});
});

describe('other tables', () => {
	it('get an Export button and an Export selected bulk action, both exporting to csv', () => {
		const panel = panelWithPlugin();
		const orders = table(panel, 'orders');
		expect(orders.headerActions.map((a: any) => [a.name, a.export])).toEqual([['exportCsv', 'csv']]);
		expect(orders.bulkActions.map((a: any) => [a.name, a.export])).toEqual([['exportCsvSelected', 'csv']]);
	});

	it('are written as CSV', () => {
		const panel = panelWithPlugin();
		const { content } = panel.getExporter('csv')!([{ title: 'One' }], columns, {
			resourceSlug: 'orders',
			resourceLabel: 'Order',
		});
		expect(content).toBe('Title\nOne\n');
	});
});
