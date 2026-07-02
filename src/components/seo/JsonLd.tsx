type JsonLdProps = {
	data: unknown;
};

export function JsonLd({ data }: JsonLdProps) {
	if (data == null) {
		return null;
	}

	const json =
		typeof data === "string" ? data : JSON.stringify(data);

	if (!json.trim()) {
		return null;
	}

	return (
		<script
			type="application/ld+json"
			dangerouslySetInnerHTML={{
				__html: json.replace(/</g, "\\u003c"),
			}}
		/>
	);
}
