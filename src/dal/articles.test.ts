import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { getArticles } from './articles';

const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });

test('loads published articles from every Strapi page for the requested site', async () => {
	const articles = Array.from({ length: 26 }, (_, index) => ({
		documentId: `document-${index + 1}`,
		path: `article-${index + 1}`,
	}));
	const requests: URL[] = [];
	globalThis.fetch = (async (input: string | URL | Request) => {
		const url = new URL(String(input));
		requests.push(url);
		const page = Number(url.searchParams.get('pagination[page]') ?? 1);
		const pageSize = 25;
		return Response.json({
			data: articles.slice((page - 1) * pageSize, page * pageSize),
			meta: { pagination: { page, pageSize, pageCount: 2, total: articles.length } },
		});
	}) as typeof fetch;

	const { data } = await getArticles('lignin.by');
	assert.deepEqual(data, articles);
	assert.deepEqual(requests.map((url) => url.searchParams.get('pagination[page]')), ['1', '2']);
	assert.ok(requests.every((url) => url.searchParams.get('filters[site]') === 'lignin.by'));
	assert.ok(requests.every((url) => url.searchParams.get('status') === 'published'));
});
