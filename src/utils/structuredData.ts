import { getSiteUrl, type SiteDomain } from './siteUrl';

const SITE_DISPLAY_NAMES: Record<SiteDomain, string> = {
	'lignin.by': 'Lignin.by',
	'ligninsorbent.ru': 'Ligninsorbent.ru',
};

/**
 * Возвращает публичное имя сайта для микроразметки
 */
export function getSiteDisplayName(): string {
	const domain = getSiteUrl();
	try {
		const hostname = new URL(domain).hostname;
		if (hostname === 'lignin.by' || hostname === 'localhost') {
			return SITE_DISPLAY_NAMES['lignin.by'];
		}
	} catch {
		// ignore
	}
	return SITE_DISPLAY_NAMES['ligninsorbent.ru'];
}

type StructuredDataValue =
	| string
	| number
	| boolean
	| null
	| undefined
	| StructuredDataValue[]
	| { [key: string]: StructuredDataValue };

/**
 * Заменяет хардкоденые URL и домены в structuredData, пришедшей из Strapi,
 * на актуальные значения из env-переменных.
 *
 * Заменяет поля: url, logo, alternateName, canonicalURL и значения в массивах sameAs/urls.
 */
export function normalizeStructuredData(
	data: unknown,
): StructuredDataValue | undefined | null {
	if (data == null) {
		return data;
	}
	if (typeof data !== 'object' && typeof data !== 'string' && typeof data !== 'number' && typeof data !== 'boolean') {
		return undefined;
	}
	if (typeof data !== 'object') {
		return data as StructuredDataValue;
	}

	const siteUrl = getSiteUrl();

	// Заменяем хардкоденые домены lignin.by и ligninsorbent.ru на актуальный siteUrl
	const replacements: [string | RegExp, string][] = [
		[/https?:\/\/lignin\.by\b/g, siteUrl],
		[/https?:\/\/ligninsorbent\.ru\b/g, siteUrl],
	];

	function normalizeString(value: string): string {
		let result = value;
		for (const [pattern, replacement] of replacements) {
			result = result.replace(pattern, replacement);
		}
		return result;
	}

	if (Array.isArray(data)) {
		return data.map((item) => normalizeStructuredData(item) as StructuredDataValue) as StructuredDataValue[];
	}

	const result: { [key: string]: StructuredDataValue } = {};
	for (const [key, value] of Object.entries(data)) {
		if (typeof value === 'string') {
			result[key] = normalizeString(value);
		} else if (typeof value === 'object' && value !== null) {
			result[key] = normalizeStructuredData(value) as StructuredDataValue;
		} else {
			result[key] = value;
		}
	}
	return result;
}
