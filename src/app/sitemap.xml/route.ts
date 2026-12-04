import { getArticles } from "@/dal/articles";
import { getCurrentSite, getSiteUrl } from "@/utils/siteUrl";

export const revalidate = 3600;

function toXml(entries: Array<{ url: string; lastmod?: string }>): string {
	const body = entries
		.map(
			(entry) => `  <url>
    <loc>${entry.url.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</loc>
    ${entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : ""}
  </url>`,
		)
		.join("\n");

	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>`;
}

export async function GET() {
	const baseUrl = getSiteUrl();
	const site = getCurrentSite();
	const { data: articles } = await getArticles(site);

	const sitemap = toXml([
		{ url: baseUrl },
		{ url: `${baseUrl}/articles` },
		...articles.flatMap((article) => {
			const path = typeof article.path === "string" ? article.path.trim() : "";
			if (!path) return [];
			const updatedAt = typeof article.updatedAt === "string" ? Date.parse(article.updatedAt) : NaN;
			const lastmod = Number.isFinite(updatedAt)
				? new Date(updatedAt).toISOString()
				: undefined;

			return [{ url: `${baseUrl}/${path}`, lastmod }];
		}),
	]);

	return new Response(sitemap, {
		headers: {
			"Content-Type": "application/xml; charset=utf-8",
		},
	});
}
