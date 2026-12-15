import { describe, expect, it } from 'vitest';
import { csvExporter } from './csvExporter';

const columns = [
	{ type: 'text', name: 'name', label: 'Name' },
	{ type: 'text', name: 'email', label: 'Email' },
] as any;

const ctx = { resourceSlug: 'users', resourceLabel: 'User' };

describe('csvExporter', () => {
	it('builds a header row from column labels and one row per record', () => {
		const { content, contentType, filename } = csvExporter(
			[
				{ name: 'Ada', email: 'ada@example.com' },
				{ name: 'Alan', email: 'alan@example.com' },
			],
			columns,
			ctx,
		);

		expect(content).toBe('Name,Email\nAda,ada@example.com\nAlan,alan@example.com\n');
		expect(contentType).toBe('text/csv;charset=utf-8');
		expect(filename).toMatch(/^users-\d{4}-\d{2}-\d{2}\.csv$/);
	});

	it('escapes commas, quotes and newlines per RFC 4180', () => {
		const { content } = csvExporter([{ name: 'Doe, John', email: 'a "quote"\nnewline' }], columns, ctx);
		expect(content).toBe('Name,Email\n"Doe, John","a ""quote""\nnewline"\n');
	});

	it('renders null/undefined as empty and objects as JSON', () => {
		const { content } = csvExporter([{ name: null, email: { primary: 'x@y.z' } }], columns, ctx);
		expect(content).toBe('Name,Email\n,"{""primary"":""x@y.z""}"\n');
	});

	it('neutralises cells a spreadsheet would run as a formula', () => {
		const { content } = csvExporter(
			[
				{ name: '=HYPERLINK("http://evil.example","x")', email: '@SUM(A1)' },
				{ name: '+1+2', email: '-2+3' },
				{ name: '\tcmd', email: 'plain' },
			],
			columns,
			ctx,
		);
		expect(content).toBe(
			'Name,Email\n"\'=HYPERLINK(""http://evil.example"",""x"")",\'@SUM(A1)\n\'+1+2,\'-2+3\n"\'\tcmd",plain\n',
		);
	});

	it('neutralises formulas behind leading spaces and full-width signs', () => {
		const { content } = csvExporter(
			[
				{ name: '  =1+1', email: '\u00a0@SUM(A1)' },
				{ name: '\uff1dcmd()', email: '\uff0b1' },
			],
			columns,
			ctx,
		);
		expect(content).toBe("Name,Email\n'  =1+1,'\u00a0@SUM(A1)\n'\uff1dcmd(),'\uff0b1\n");
	});

	it('quotes fields with semicolons or tabs (other delimiters spreadsheets detect)', () => {
		const { content } = csvExporter([{ name: 'a;b', email: 'c\td' }], columns, ctx);
		expect(content).toBe('Name,Email\n"a;b","c\td"\n');
	});

	it('keeps numbers and numeric text as they are', () => {
		const { content } = csvExporter([{ name: -5, email: '-12.5' }], columns, ctx);
		expect(content).toBe('Name,Email\n-5,-12.5\n');
	});

	it('emits only the header row when there are no records', () => {
		const { content } = csvExporter([], columns, ctx);
		expect(content).toBe('Name,Email\n');
	});
});
