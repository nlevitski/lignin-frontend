import {
	getArticles,
	getArticlesPageContent,
	getExcludedArticles,
} from "@/dal/articles";
import styles from "./articles.module.scss";
import { Articles } from "./Articles";
import { getMetaTagsByPath } from "@/dal/metaTags";
import { getCurrentSite, getSiteUrl, toAbsoluteUrl } from "@/utils/siteUrl";
import { getHreflangUrls } from "@/utils/hreflang";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSiteDisplayName } from "@/utils/structuredData";
import { getContactInfo } from "@/dal/contacts";

export const revalidate = 3600;
const defaultMetaTags = {
	title: "Лигнин. Статьи. Научные исследования",
	description: "Cтатьи о применении лигнина в различных сферах",
	keywords: "Сорбент лигнин статьи научные исследования использование",
	alternates: {
		canonical: `${getSiteUrl()}/articles`,
	},
	openGraph: {
		title: "Лигнин. Статьи. Научные исследования",
		description: "Cтатьи о применении лигнина в различных сферах",
		type: "website",
		url: `${getSiteUrl()}/articles`,
		images: [`${getSiteUrl()}/images/webp/backgrounds/bg4.webp`],
	},
	robots: "index, follow",
};
export async function generateMetadata() {
	const {
		data: { seo },
	} = await getMetaTagsByPath(
		"articles-page?populate[seo][populate][openGraph][populate]=ogImage",
	);
	const hreflangUrls = getHreflangUrls("articles");

	return {
		alternates: {
			canonical: toAbsoluteUrl(seo.canonicalURL),
			languages: hreflangUrls,
		},
		title: seo.metaTitle || defaultMetaTags.title,
		description: seo.metaDescription || defaultMetaTags.description,
		keywords: seo.keywords || defaultMetaTags.keywords,
		openGraph: {
			title: seo.openGraph.ogTitle || defaultMetaTags.openGraph.title,
			description:
				seo.openGraph.ogDescription ||
				defaultMetaTags.openGraph.description,
			type: seo.openGraph.ogType || defaultMetaTags.openGraph.type,
			url:
				toAbsoluteUrl(seo.openGraph.ogUrl) ||
				defaultMetaTags.openGraph.url,
			images: [
				{
					url: toAbsoluteUrl(seo.openGraph.ogImage?.url) || "",
					width: seo.openGraph.ogImage?.width || 0,
					height: seo.openGraph.ogImage?.height || 0,
					alt: seo.openGraph.ogImage?.alternativeText || "",
				},
			],
		},
		robots: seo.metaRobots || defaultMetaTags.robots,
	};
}

export default async function ArticlesPage() {
	const site = getCurrentSite();
	const {
		0: result,
		1: excludedArticles,
		2: articlePageContent,
		3: metaTags,
		4: contactInfo,
	} = await Promise.all([
		getArticles(site),
		getExcludedArticles(),
		getArticlesPageContent(),
		getMetaTagsByPath(
			"articles-page?populate[seo][populate][openGraph][populate]=ogImage",
		),
		getContactInfo(site),
	]);

	const articlesStructuredData = {
		"@context": "https://schema.org",
		"@type": metaTags.data.seo.openGraph.ogType || "CollectionPage",
		headline:
			articlePageContent.data.title || "Статьи о применении лигнина",
		description:
			metaTags.data.seo.metaDescription ||
			"Статьи о применении лигнина в различных сферах",
		...(metaTags.data.seo.openGraph.ogImage?.url && {
			image: toAbsoluteUrl(metaTags.data.seo.openGraph.ogImage.url),
		}),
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
					{/* Статьи о применении лигнина */}
					{articlePageContent.data.title}
				</h1>
				<Articles
					articles={result}
					excludedArticles={excludedArticles}
				/>
				;
			</div>
		</div>
	);
}
