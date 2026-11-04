import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { getContactInfo } from "./contacts";
import { parseContacts, type ContactInfo } from "../utils/contacts";

const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });

function entry(site: ContactInfo["site"] = "lignin.by"): ContactInfo {
	return {
		site, legalName: "Организация", country: "Беларусь", showCountry: true,
		phone: "+375291234567", phoneFormatted: "+375 29 123 45 67",
		email: "contact@example.com", whatsappUrl: "https://wa.me/375291234567",
		telegramUrl: "https://t.me/example", instagramUrl: null,
	};
}

test("never uses another domain's contacts, missing entries or duplicates", () => {
	assert.throws(() => parseContacts({ data: [entry("ligninsorbent.ru")] }, "lignin.by"));
	assert.throws(() => parseContacts({ data: [] }, "lignin.by"));
	assert.throws(() => parseContacts({ data: [entry(), entry()] }, "lignin.by"));
});

test("rejects inconsistent numbers and unsafe contact links", () => {
	assert.throws(() => parseContacts({ data: [{ ...entry(), phone: "+79991234567" }] }, "lignin.by"));
	assert.throws(() => parseContacts({ data: [{ ...entry(), telegramUrl: "javascript:alert(1)" }] }, "lignin.by"));
	assert.throws(() => parseContacts({ data: [{ ...entry(), email: "bad@example.com?bcc=other@example.com" }] }, "lignin.by"));
});

test("optional links can be removed and internal fields are excluded", () => {
	const parsed = parseContacts({ data: [{ ...entry(), telegramUrl: "", whatsappUrl: null, internalNotes: "private" }] }, "lignin.by");
	assert.equal(parsed.telegramUrl, null);
	assert.equal(parsed.whatsappUrl, null);
	assert.equal("internalNotes" in parsed, false);
});

test("requests each domain separately and lets Next.js revalidate the data every minute", async () => {
	const requests: URL[] = [];
	globalThis.fetch = (async (input: string | URL | Request, options?: RequestInit & { next?: { revalidate: number } }) => {
		const url = new URL(String(input));
		requests.push(url);
		assert.equal(options?.cache, "force-cache");
		assert.equal(options?.next?.revalidate, 60);
		const site = url.searchParams.get("filters[site]") as ContactInfo["site"];
		return Response.json({ data: [entry(site)] });
	}) as typeof fetch;
	for (const site of ["lignin.by", "ligninsorbent.ru"] as const) {
		assert.equal((await getContactInfo(site)).site, site);
	}
	assert.equal(requests[0].searchParams.get("filters[site]"), "lignin.by");
	assert.equal(requests[1].searchParams.get("filters[site]"), "ligninsorbent.ru");
});

test("CMS failures reject regeneration so Next.js can keep the previously rendered page", async () => {
	globalThis.fetch = (async () => new Response(null, { status: 503 })) as typeof fetch;
	await assert.rejects(getContactInfo("lignin.by"), /HTTP 503/);
});
