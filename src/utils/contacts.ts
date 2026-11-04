import type { SiteDomain } from "./siteUrl";

export type ContactInfo = {
	site: SiteDomain;
	legalName: string;
	country: string;
	showCountry: boolean;
	phone: string;
	phoneFormatted: string;
	email: string;
	whatsappUrl: string | null;
	telegramUrl: string | null;
	instagramUrl: string | null;
};

export function parseContacts(response: unknown, site: SiteDomain): ContactInfo {
	const entries = (response as { data?: unknown } | null)?.data;
	if (!Array.isArray(entries) || entries.length !== 1) {
		throw new Error(`Expected exactly one contact entry for ${site}`);
	}
	const entry = entries[0] as Record<string, unknown> | null;
	if (entry?.site !== site) throw new Error(`Contact site does not match ${site}`);

	function required(field: string): string {
		const value = entry?.[field];
		if (typeof value !== "string" || !value.trim()) {
			throw new Error(`Missing contact field ${field} for ${site}`);
		}
		return value.trim();
	}

	function socialUrl(field: string): string | null {
		const value = entry?.[field];
		if (value == null || value === "") return null;
		if (typeof value !== "string" || !/^https:\/\/\S+$/.test(value)) {
			throw new Error(`Invalid ${field} for ${site}: use a full HTTPS URL`);
		}
		const url = new URL(value);
		if (!url.hostname || url.username || url.password) {
			throw new Error(`Invalid ${field} for ${site}`);
		}
		return value;
	}

	const phone = required("phone");
	const phoneFormatted = required("phoneFormatted");
	const email = required("email");
	if (!/^\+[1-9][0-9]{6,14}$/.test(phone)) {
		throw new Error(`Invalid contact phone for ${site}: use + and digits only`);
	}
	if (phoneFormatted.replace(/[^+0-9]/g, "") !== phone) {
		throw new Error(`phoneFormatted and phone must contain the same number for ${site}`);
	}
	if (!/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email)) {
		throw new Error(`Invalid contact email for ${site}`);
	}
	if (typeof entry.showCountry !== "boolean") {
		throw new Error(`Invalid showCountry for ${site}`);
	}
	return {
		site,
		legalName: required("legalName"),
		country: required("country"),
		showCountry: entry.showCountry,
		phone,
		phoneFormatted,
		email,
		whatsappUrl: socialUrl("whatsappUrl"),
		telegramUrl: socialUrl("telegramUrl"),
		instagramUrl: socialUrl("instagramUrl"),
	};
}
