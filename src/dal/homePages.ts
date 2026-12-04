import { notFound } from 'next/navigation';
import { getStrapiBaseUrl } from '@/utils/strapiBaseUrl';
import type { SiteDomain } from '@/utils/siteUrl';
import type { CollectionResponse, Document, SingleMedia, StrapiRichTextBlock } from './common';
import type { Seo } from './metaTags';

type HomePageEntry = Document<{
	site: SiteDomain;
	heroContent: StrapiRichTextBlock[] | null;
	heroBackground: SingleMedia[] | null;
	heroVideo?: { url: string; mime: string } | null;
	seo: Seo[] | null;
}>;

const homePageCache = { cache: 'force-cache', next: { revalidate: 3600 } } as const;
const heroVideoPopulate = 'populate[heroVideo]';

export async function getHomePage(site: SiteDomain): Promise<HomePageEntry> {
	const url = new URL(`${getStrapiBaseUrl()}/api/home-pages`);
	url.searchParams.set('filters[site]', site);
	url.searchParams.set('pagination[pageSize]', '2');
	url.searchParams.set('populate[seo][populate][openGraph][populate]', '*');
	url.searchParams.set('populate[heroBackground]', 'true');
	url.searchParams.set(heroVideoPopulate, 'true');

	let response = await fetch(url.toString(), homePageCache);
	if (response.status === 400) {
		const { error } = await response.json().catch(() => ({}));
		// Builds may still point at a Strapi instance without the new field.
		if (error?.details?.key === 'heroVideo' && error.details.param === 'populate') {
			url.searchParams.delete(heroVideoPopulate);
			response = await fetch(url.toString(), homePageCache);
		}
	}
	if (response.status === 404) return notFound();
	if (!response.ok) {
		throw new Error(`Failed to load the home page for ${site}: HTTP ${response.status}`);
	}
	const { data }: CollectionResponse<HomePageEntry> = await response.json();
	const [homePage] = data;
	if (data.length !== 1 || homePage.site !== site) {
		throw new Error(`Expected exactly one home page for ${site}`);
	}
	return homePage;
}
