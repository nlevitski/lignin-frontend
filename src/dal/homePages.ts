import { fetchJson } from '@/utils/fetchJson';
import { getStrapiBaseUrl } from '@/utils/strapiBaseUrl';
import type { OpenGraph, Seo, OgImage, StructuredData } from './metaTags';

export type HomePageEntry = {
	id: number;
	documentId: string;
	createdAt: string;
	updatedAt: string;
	publishedAt: string;
	site: string;
	heroContent: unknown[];
	seo: Array<
		Seo & {
			openGraph: OpenGraph & {
				ogImage: OgImage | null;
			};
			structuredData: StructuredData | null;
		}
	>;
	heroBackground: unknown[];
};

type Pagination = {
	page: number;
	pageSize: number;
	pageCount: number;
	total: number;
};

type Response<T> = {
	data: T;
	meta: { pagination: Pagination };
};

export function getHomePages(): Promise<Response<HomePageEntry[]>> {
	const url = new URL(`${getStrapiBaseUrl()}/api/home-pages`);
	url.searchParams.set('populate[seo][populate][openGraph][populate]', '*');
	url.searchParams.set('populate[heroBackground]', 'true');

	return fetchJson({
		url: url.toString(),
	});
}
