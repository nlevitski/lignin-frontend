import { fetchJson } from '@/utils/fetchJson';
import { getStrapiBaseUrl } from '@/utils/strapiBaseUrl';
import type { SiteDomain } from '@/utils/siteUrl';
import type { CollectionResponse, Document, SingleMedia, StrapiRichTextBlock } from './common';
import type { Seo } from './metaTags';

type HomePageEntry = Document<{
	site: SiteDomain;
	heroContent: StrapiRichTextBlock[] | null;
	heroBackground: SingleMedia[] | null;
	seo: Seo[] | null;
}>;

export async function getHomePage(site: SiteDomain): Promise<HomePageEntry> {
	const url = new URL(`${getStrapiBaseUrl()}/api/home-pages`);
	url.searchParams.set('filters[site]', site);
	url.searchParams.set('pagination[pageSize]', '2');
	url.searchParams.set('populate[seo][populate][openGraph][populate]', '*');
	url.searchParams.set('populate[heroBackground]', 'true');

	const { data } = await fetchJson<CollectionResponse<HomePageEntry>>({
		url: url.toString(),
	});
	const [homePage] = data;
	if (data.length !== 1 || homePage.site !== site) {
		throw new Error(`Expected exactly one home page for ${site}`);
	}
	return homePage;
}
