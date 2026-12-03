import {
	getArticles,
	getArticlesPageContent,
	getExcludedArticles,
} from "@/dal/articles";
import styles from "./articles.module.scss";
import { Articles } from "./Articles";
import { getAlternateSite, getCurrentSite, getSiteUrl, toAbsoluteUrl } from "@/utils/siteUrl";
import { getPairedHreflangUrls } from "@/utils/hreflang";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSiteDisplayName } from "@/utils/structuredData";
import { getContactInfo } from "@/dal/contacts";
import { notFound } from "next/navigation";

export const revalidate = 3600;
const defaultMetaTags = {
	title: "Лигнин. Статьи. Научные исследования",
	description: "Cтатьи о применении лигнина в различных сферах",
	keywords: "Сорбент лигнин статьи научные исследования использование",
	openGraph: {
		title: "Лигнин. Статьи. Научные исследования",
		description: "Cтатьи о применении лигнина в различных сферах",
		type: "website",
		images: [`${getSiteUrl()}/images/webp/backgrounds/bg4.webp`],
	},
	robots: "index, follow",
};
export async function generateMetadata() {
	const site = getCurrentSite();
	const [page, alternatePage] = await Promise.all([
		getArticlesPageContent(site),
		getArticlesPageContent(getAlternateSite(site)),
	]);
	if (!page) return notFound();
	const seo = page.seo;
	const openGraph = seo?.openGraph;
	const image = openGraph?.ogImage;
	const imageUrl = toAbsoluteUrl(image?.url);
	const canonical = `${getSiteUrl()}/articles`;

	return {
		alternates: {
			canonical,
			languages: getPairedHreflangUrls("articles", alternatePage !== null),
		},
		title: seo?.metaTitle || defaultMetaTags.title,
		description: seo?.metaDescription || defaultMetaTags.description,
		keywords: seo?.keywords || defaultMetaTags.keywords,
		openGraph: {
			title: openGraph?.ogTitle || defaultMetaTags.openGraph.title,
			description: openGraph?.ogDescription || defaultMetaTags.openGraph.description,
			type: openGraph?.ogType || defaultMetaTags.openGraph.type,
			url: canonical,
			images: image && imageUrl
				? [{ url: imageUrl, width: image.width, height: image.height, alt: image.alternativeText }]
				: defaultMetaTags.openGraph.images,
		},
		robots: seo?.metaRobots || defaultMetaTags.robots,
	};
}

export default async function ArticlesPage() {
	const site = getCurrentSite();
	const [result, excludedArticles, page, contactInfo] = await Promise.all([
		getArticles(site),
		getExcludedArticles(),
		getArticlesPageContent(site),
		getContactInfo(site),
	]);
	if (!page) return notFound();
	const seo = page.seo;
	const imageUrl = toAbsoluteUrl(seo?.openGraph?.ogImage?.url);

	const articlesStructuredData = {
		"@context": "https://schema.org",
		"@type": seo?.openGraph?.ogType || "CollectionPage",
		headline: page.title,
		description: seo?.metaDescription || "Статьи о применении лигнина в различных сферах",
		...(imageUrl && { image: imageUrl }),
			author: {
				"@type": "Organization",
				name: getSiteDisplayName(),
			},
		publisher: {
			"@type": "Organization",
			name: contactInfo.legalName,
			logo: {
				"@type": "ImageObject",
				url: `${getSiteUrl()}/logo.svg`,
			},
		},
		datePublished: result.data[0]?.publishedAt || new Date().toISOString(),
		dateModified:
			result.data[0]?.updatedAt ||
			result.data[0]?.publishedAt ||
			new Date().toISOString(),
		mainEntity: {
			"@type": "ItemList",
			itemListElement: result.data.map((article, index) => ({
				"@type": "ListItem",
				position: index + 1,
				url: `${getSiteUrl()}/${article.path}`,
				name: article.title,
			})),
		},
	};

	return (
		<div className={styles.articles}>
			<JsonLd data={articlesStructuredData} />
			<div className={styles.container}>
				<h1 className={`${styles.title} ${styles.upper}`}>
					{page.title}
				</h1>
				<Articles
					articles={result}
					excludedArticles={excludedArticles}
				/>
			</div>
		</div>
	);
}
