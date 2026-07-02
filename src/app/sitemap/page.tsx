import Link from "next/link";
import styles from "./sitemap.module.scss";
import { getArticles } from "@/dal/articles";
import { getSitemapsByDomain, type SitemapEntry } from "@/dal/sitemaps";
import { getCurrentSite, toAbsoluteUrl } from "@/utils/siteUrl";
import { getHreflangUrls } from "@/utils/hreflang";
import { normalizeStructuredData } from "@/utils/structuredData";

const links = [
	{
		title: "Производим СОРБЕНТ, АДСОРБЕНТ, ЭНТЕРОСОРБЕНТ - ЛИГНИН очищенный. Сорбент для ЛАРН. Брикеты пеллеты из лигнина",
		description:
			"Производим СОРБЕНТ, АДСОРБЕНТ, ЭНТЕРОСОРБЕНТ - ЛИГНИН гидролизный высокой степени очистки. Сорбент для ЛАРН. Россия Беларусь Казахстан Узбекистан Грузия Молдова",
		href: "/",
	},
	{
		title: "Cтатьи о применении лигнина в различных сферах",
		description: "Сорбент лигнин статьи научные исследования использование",
		href: "/articles",
	},
];

function selectSitemapEntry(domain: string, entries: SitemapEntry[]) {
	return entries.find((entry) => entry.for === domain) ?? entries[0];
}

function renderJsonLd(structuredData: unknown) {
	if (structuredData == null) {
		return null;
	}

	const json =
		typeof structuredData === "string"
			? structuredData
			: JSON.stringify(structuredData);

	if (!json.trim()) {
		return null;
	}

	return json.replace(/</g, "\\u003c");
}

// const defaultMetaTags = {
// 	title: 'Карта сайта - Лигнин гидролизный',
// 	description:
// 		'Производим СОРБЕНТ, АДСОРБЕНТ, ЭНТЕРОСОРБЕНТ - ЛИГНИН гидролизный высокой степени очистки. Сорбент для ЛАРН. Россия Беларусь Казахстан Узбекистан Грузия Молдова',
// 	alternates: {
// 		canonical: 'https://ligninsorbent.ru/sitemap',
// 	},
// 	openGraph: {
// 		title: 'Карта сайта - Лигнин гидролизный',
// 		description:
// 			'Производим СОРБЕНТ, АДСОРБЕНТ, ЭНТЕРОСОРБЕНТ - ЛИГНИН гидролизный высокой степени очистки',
// 		type: 'website',
// 		url: 'https://ligninsorbent.ru/sitemap',
// 	},
// };
export async function generateMetadata() {
	const site = getCurrentSite();
	const { data } = await getSitemapsByDomain(site);
	const entry = selectSitemapEntry(site, data);
	const hreflangUrls = getHreflangUrls("sitemap");
	if (entry?.seo) {
		return {
			alternates: {
				canonical: toAbsoluteUrl(entry.seo.canonicalURL),
				languages: hreflangUrls,
			},
			title: entry.seo.metaTitle,
			description: entry.seo.metaDescription,
			openGraph: {
				title: entry.seo.openGraph.ogTitle,
				description: entry.seo.openGraph.ogDescription,
				type: entry.seo.openGraph.ogType,
				url: toAbsoluteUrl(entry.seo.openGraph.ogUrl),
			},
		};
	}
	return {};
}
export default async function SitemapPage() {
	const site = getCurrentSite();
	const {
		0: sitemapRes,
		1: { data: articles },
	} = await Promise.all([getSitemapsByDomain(site), getArticles(site)]);
	const sitemapEntry = selectSitemapEntry(site, sitemapRes.data);
	const title = sitemapEntry?.title;
	const structuredData = renderJsonLd(
		normalizeStructuredData(sitemapEntry?.seo?.structuredData),
	);
	const newArticles = articles.flatMap((article) => {
		if (
			!article ||
			typeof article.path !== "string" ||
			article.path === "hydrolyzedlignin"
		) {
			return [];
		}

		return [
			{
				title: article.title,
				description: article.metaDescription,
				href: `/${article.path}`,
			},
		];
	});
	const currentLinks = [...links, ...newArticles];
	return (
		<div className={styles.container}>
			{structuredData ? (
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: structuredData,
					}}
				/>
			) : null}
			<div className={styles.holder}>
				<h1 className={styles.header}>{title || "Карта сайта"}</h1>
				{currentLinks.map((link) => (
					<Link
						className={styles.link}
						href={link.href}
						key={link.href}
						prefetch={link.href === "/articles" ? false : undefined}
					>
						<h2 className={styles.title}>{link.title}</h2>
						<p className={styles.description}>{link.description}</p>
					</Link>
				))}
			</div>
		</div>
	);
}
