import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { getHomePage } from './homePages';

const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });

test('builds against older Strapi with the same site, images and SEO query', async () => {
	const requests: URL[] = [];
	const entry = { site: 'lignin.by', heroBackground: [{ url: '/uploads/cover.webp' }] };
	globalThis.fetch = (async (input: string | URL | Request) => {
		const url = new URL(String(input));
		requests.push(url);
		if (url.searchParams.has('populate[heroVideo]')) {
			return Response.json(
				{ error: { details: { key: 'heroVideo', param: 'populate' } } },
				{ status: 400 },
			);
		}
		return Response.json({ data: [entry] });
	}) as typeof fetch;

	assert.deepEqual(await getHomePage('lignin.by'), entry);
	assert.deepEqual(requests.map((url) => url.searchParams.has('populate[heroVideo]')), [true, false]);
	requests[0].searchParams.delete('populate[heroVideo]');
	assert.equal(requests[0].href, requests[1].href);
	assert.equal(requests[1].searchParams.get('filters[site]'), 'lignin.by');
	assert.equal(requests[1].searchParams.get('populate[heroBackground]'), 'true');
});
