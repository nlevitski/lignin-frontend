import { getArticleByPath, getArticles, hasPublishedArticle } from "@/dal/articles";
import { Article } from "./Article";
import { getAlternateSite, getCurrentSite, getSiteUrl, toAbsoluteUrl } from "@/utils/siteUrl";
import { getSiteDisplayName } from "@/utils/structuredData";
import { getPairedHreflangUrls } from "@/utils/hreflang";
import { JsonLd } from "@/components/seo/JsonLd";
import { getContactInfo } from "@/dal/contacts";

export async function generateStaticParams() {
	const site = getCurrentSite();
	const { data } = await getArticles(site);

	return data.flatMap((article) => {
		if (!article || typeof article.path !== "string") {
			return [];
		}

		const path = article.path.trim();
		return path ? [{ path }] : [];
	});
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ path: string }>;
}) {
	const { path } = await params;
	const site = getCurrentSite();
	const [{ data }, hasAlternate] = await Promise.all([
		getArticleByPath(path, site),
		hasPublishedArticle(path, getAlternateSite(site)),
	]);
	const nonEmpty = (value?: string | null) =>
		value && value.trim().length > 0 ? value : undefined;
	const coverUrl = nonEmpty(data.cover?.url);
	const metaDescription = nonEmpty(data?.metaDescription);
	const metaKeywords = nonEmpty(data?.metaKeywords);
	const hreflangUrls = getPairedHreflangUrls(path, hasAlternate);

	return {
		title: data.title,
		description: metaDescription,
		keywords: metaKeywords,
		alternates: {
			canonical: `${getSiteUrl()}/${path}`,
			languages: hreflangUrls,
		},
		openGraph: {
			title: data.title,
			description: metaDescription,
			type: "website",
			url: `${getSiteUrl()}/${path}`,
			images: coverUrl ? [toAbsoluteUrl(coverUrl)] : undefined,
		},
	};
}
export const revalidate = 3600;
export default async function ArticlePage({
	params,
}: {
	params: Promise<{ path: string }>;
}) {
	const { path } = await params;
	const site = getCurrentSite();
	const [{ data }, contactInfo] = await Promise.all([
		getArticleByPath(path, site),
		getContactInfo(site),
	]);

	const articleStructuredData = {
		"@context": "https://schema.org",
		"@type": "Article",
		headline: data.title,
		description: data.metaDescription || data.subtitle,
		image: toAbsoluteUrl(data.cover?.url),
		datePublished: data.publishedAt,
		dateModified: data.updatedAt,
		author: {
			"@type": "Organization",
			name: contactInfo.legalName,
		},
			publisher: {
				"@type": "Organization",
				name: getSiteDisplayName(),
			},
		mainEntityOfPage: {
			"@type": "WebPage",
			"@id": `${getSiteUrl()}/${path}`,
		},
	};

	return (
		<>
			<JsonLd data={articleStructuredData} />
			<Article article={data} />
		</>
	);
}
