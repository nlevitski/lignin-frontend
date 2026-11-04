import { getCurrentSite, type SiteDomain } from "@/utils/siteUrl";
import { getStrapiBaseUrl } from "@/utils/strapiBaseUrl";
import { parseContacts, type ContactInfo } from "@/utils/contacts";

const fields = [
	"site", "legalName", "country", "showCountry", "phone", "phoneFormatted",
	"email", "whatsappUrl", "telegramUrl", "instagramUrl",
];

export async function getContactInfo(site: SiteDomain = getCurrentSite()): Promise<ContactInfo> {
	const url = new URL(`${getStrapiBaseUrl().replace(/\/+$/, "")}/api/site-contacts`);
	url.searchParams.set("filters[site]", site);
	url.searchParams.set("pagination[pageSize]", "2");
	fields.forEach((field, index) => url.searchParams.set(`fields[${index}]`, field));

	// Fetch is deduplicated within a render and cached across requests by Next.js.
	// The shortest revalidation interval also applies to the prerendered page.
	const response = await fetch(url.toString(), {
		cache: "force-cache",
		next: { revalidate: 60 },
	});
	if (!response.ok) {
		throw new Error(`Cannot load contacts for ${site}: HTTP ${response.status}`);
	}
	return parseContacts(await response.json(), site);
}
