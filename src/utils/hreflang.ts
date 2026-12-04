export function getHreflangUrls(path = "") {
	const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
	const pathSegment = normalizedPath ? `/${normalizedPath}` : "";

	return {
		"ru-RU": `https://ligninsorbent.ru${pathSegment}`,
		"ru-BY": `https://lignin.by${pathSegment}`,
	};
}

export function getPairedHreflangUrls(path: string, hasAlternate: boolean) {
	return hasAlternate ? getHreflangUrls(path) : undefined;
}
