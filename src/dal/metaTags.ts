export type Seo = {
	id: number;
	metaTitle: string;
	metaDescription: string;
	keywords: string;
	metaRobots: string;
	metaViewport: string | null;
	canonicalURL: string;
	structuredData: StructuredData;
  openGraph: OpenGraph;
}
export type OpenGraph = {
	id: number;
	ogTitle: string;
	ogDescription: string;
	ogUrl: string;
	ogType: string;
  ogImage: OgImage;
}
export type OgImage = {
	id: number;
	documentId: string;
	name: string;
	caption: null;
	width: number;
	height: number;
	formats: ImageFormat;
	hash: string;
	ext: string;
	mime: string;
	size: number;
	url: string;
	previewUrl: null;
	provider: string;
	provider_metadata: null;
	createdAt: string;
	updatedAt: string;
	publishedAt: string;
	alternativeText: string | null;
}
export type ImageFormat = {
	name: string;
	hash: string;
	ext: string;
	mime: string;
	path: null;
	width: number;
	height: number;
	size: number;
	sizeInBytes: number;
	url: string;
};
export type Formats<
	T extends string = 'thumbnail' | 'medium' | 'small' | 'large'
> = {
	[K in T]: ImageFormat;
};

export type StructuredData = {
	'@context': string;
	'@type': string;
	name: string;
	url: string;
	description: string;
}
