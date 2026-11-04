import "./globals.css";
import { tildaSans } from "@/fonts/fonts";
import { Footer } from "@/components/footer/Footer";
import { Feedback } from "@/components/feedback/Feedback";
import { Menu } from "@/components/menu/Menu";
import { getBigboards } from "@/dal/articles";
import { Analytics } from "@/components/analytics/Analytics";
import { AnalyticsHead } from "@/components/analytics/AnalyticsHead";
import { getHomePages } from "@/dal/homePages";
import { getContactInfo } from "@/dal/contacts";
import {
	getSiteUrl,
	getCurrentSite,
	getSiteDomain,
	toAbsoluteUrl,
} from "@/utils/siteUrl";
import { normalizeStructuredData } from "@/utils/structuredData";
import { getFeedbackFormInfo } from "@/dal/feedbackForm";
import { getHeroContent } from "@/dal/hero";
import { getHreflangUrls } from "@/utils/hreflang";
import { resolveTrackingIds } from "@/components/analytics/tracking";
import ScrollTopButton from "../components/scrollToTopButton/scrollTopButton";
// import { getFeedbackFormInfo } from '@/dal/feedbackForm';

// const montserrat = Montserrat({
// 	variable: '--font-montserrat',
// 	subsets: ['cyrillic'],
// });
const icons = {
	icon: [
		{ url: "/favicon.svg", type: "image/svg+xml" },
		{ url: "/favicon.ico", type: "image/x-icon" },
		{ url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
		{ url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
		{ url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
		{
			url: "/android-icon-192x192.png",
			sizes: "192x192",
			type: "image/png",
		},
	],
	shortcut: "/favicon.ico",
	apple: [
		{ url: "/apple-icon-180x180.png", sizes: "180x180" },
		{ url: "/apple-icon-152x152.png", sizes: "152x152" },
		{ url: "/apple-icon-144x144.png", sizes: "144x144" },
		{ url: "/apple-icon-120x120.png", sizes: "120x120" },
		{ url: "/apple-icon-114x114.png", sizes: "114x114" },
		{ url: "/apple-icon-76x76.png", sizes: "76x76" },
		{ url: "/apple-icon-72x72.png", sizes: "72x72" },
		{ url: "/apple-icon-60x60.png", sizes: "60x60" },
		{ url: "/apple-icon-57x57.png", sizes: "57x57" },
	],
};

function selectHomePageEntry<T extends { site: string }>(
	homePages: T[],
	siteDomain: string
) {
	return siteDomain === "localhost"
		? homePages[0]
		: homePages.find((entry) => entry.site === siteDomain) ?? homePages[0];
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

export async function generateMetadata() {
	const siteDomain = getSiteDomain();
	const { data: homePages } = await getHomePages();
	const homePage = selectHomePageEntry(homePages, siteDomain);
	const seo = homePage?.seo?.[0];
	const nonEmpty = (value?: string | null) =>
		value && value.trim().length > 0 ? value : undefined;
	const ogImageUrl = toAbsoluteUrl(nonEmpty(seo?.openGraph?.ogImage?.url));
	const canonicalUrl = toAbsoluteUrl(nonEmpty(seo?.canonicalURL));
	const ogUrl = toAbsoluteUrl(nonEmpty(seo?.openGraph?.ogUrl));
	const ogTitle = nonEmpty(seo?.openGraph?.ogTitle);
	const ogDescription = nonEmpty(seo?.openGraph?.ogDescription);
	const ogType = nonEmpty(seo?.openGraph?.ogType);
	const metaTitle = nonEmpty(seo?.metaTitle);
	const metaDescription = nonEmpty(seo?.metaDescription);
	const keywords = nonEmpty(seo?.keywords);
	const hreflangUrls = getHreflangUrls();

	return {
		metadataBase: new URL(getSiteUrl()),
		title: metaTitle,
		description: metaDescription,
		keywords,
		openGraph: {
			title: ogTitle,
			description: ogDescription,
			type: ogType,
			url: ogUrl,
			images: ogImageUrl
				? [
						{
							url: ogImageUrl,
							width: seo?.openGraph?.ogImage?.width || 0,
							height: seo?.openGraph?.ogImage?.height || 0,
							alt:
								seo?.openGraph?.ogImage?.alternativeText ||
								"Лигнин",
						},
					]
				: undefined,
			siteName: "Лигнин гидролизный",
		},
		alternates: {
			canonical: canonicalUrl,
			languages: hreflangUrls,
		},
		icons,
	};
}

const isAnalyticsEnabled =
	process.env.NODE_ENV === "production" &&
	process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true";

function cssUrlValue(pathOrUrl?: string | null): string {
	if (!pathOrUrl) return "none";
	return `url(${pathOrUrl})`;
}

export default async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const siteDomain = getSiteDomain();
	const site = getCurrentSite();
	const { gaId, ymId, gtmId } = resolveTrackingIds(site);
	const {
		0: { data: bigBoardsData },
		1: { data: feedbackFormInfoData },
		2: { data: heroData },
		3: { data: homePages },
		4: contactInfo,
	} = await Promise.all([
		getBigboards(site),
		getFeedbackFormInfo(),
		getHeroContent(),
		getHomePages(),
		getContactInfo(site),
	]);
	const homePage = selectHomePageEntry(homePages, siteDomain);
	const structuredData = renderJsonLd(
		normalizeStructuredData(homePage?.seo?.[0]?.structuredData),
	);

	const { 0: desktop, 1: mobile } = heroData.background ?? [];
	const heroPreloadDesktopUrl = toAbsoluteUrl(
		desktop?.formats?.large?.url ||
			desktop?.formats?.medium?.url ||
			desktop?.url,
	);
	const heroPreloadMobileSmallUrl = toAbsoluteUrl(
		mobile?.formats?.small?.url || mobile?.url,
	);
	const heroPreloadMobileMediumUrl = toAbsoluteUrl(
		mobile?.formats?.medium?.url ||
			mobile?.formats?.small?.url ||
			mobile?.url,
	);
	const heroCss = `
		:root {
			--hero-bg-xsmall: ${cssUrlValue(mobile?.formats?.xsmall?.url || mobile?.url)};
			--hero-bg-small: ${cssUrlValue(mobile?.formats?.small?.url || mobile?.url)};
			--hero-bg-medium: ${cssUrlValue(mobile?.formats?.medium?.url || mobile?.url)};
			--hero-bg-desktop-medium: ${cssUrlValue(desktop?.formats?.medium?.url || desktop?.url)};
			--hero-bg-large: ${cssUrlValue(desktop?.formats?.large?.url || desktop?.url)};
			--hero-bg-xlarge: ${cssUrlValue(desktop?.formats?.xlarge?.url || desktop?.url)};
			--hero-bg-full: ${cssUrlValue(desktop?.url)};
		}
	`;

	return (
		<html lang="ru">
			<head>
				<AnalyticsHead enabled={isAnalyticsEnabled} gtmId={gtmId} />
				{structuredData ? (
					<script
						type="application/ld+json"
						dangerouslySetInnerHTML={{
							__html: structuredData,
						}}
					/>
				) : null}
				{heroPreloadDesktopUrl && (
					<link
						rel="preload"
						as="image"
						href={heroPreloadDesktopUrl}
						media="(min-width: 769px)"
						fetchPriority="high"
					/>
				)}
				{heroPreloadMobileSmallUrl && (
					<link
						rel="preload"
						as="image"
						href={heroPreloadMobileSmallUrl}
						media="(min-width: 240px) and (max-width: 480px)"
						fetchPriority="high"
					/>
				)}
				{heroPreloadMobileMediumUrl && (
					<link
						rel="preload"
						as="image"
						href={heroPreloadMobileMediumUrl}
						media="(min-width: 481px) and (max-width: 768px)"
						fetchPriority="high"
					/>
				)}
				<style>{heroCss}</style>
			</head>
			<body className={`${tildaSans.variable}`}>
				<Analytics
					enabled={isAnalyticsEnabled}
					gaId={gaId}
					ymId={ymId}
					gtmId={gtmId}
				/>
				<Menu bigboards={bigBoardsData} contactInfo={contactInfo} />
				{children}
				<Feedback {...feedbackFormInfoData} />
				<Footer contactInfo={contactInfo} />
				<ScrollTopButton />
			</body>
		</html>
	);
}
