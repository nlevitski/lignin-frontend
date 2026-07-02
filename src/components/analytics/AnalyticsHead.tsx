import Script from "next/script";

type AnalyticsHeadProps = {
	enabled?: boolean;
	gtmId?: string;
};

export const AnalyticsHead = ({
	enabled = true,
	gtmId,
}: AnalyticsHeadProps) => {
	if (!enabled || !gtmId) {
		return null;
	}

	return (
		<>
			<Script
				id="gtm-dataLayer"
				strategy="afterInteractive"
				dangerouslySetInnerHTML={{
					__html: `
							(function(w,l){
								w[l]=w[l]||[];
								w[l].push({'gtm.start': new Date().getTime(),event:'gtm.js'});
							})(window,'dataLayer');
						`,
				}}
			/>
			<Script
				id="gtm-script"
				src={`https://www.googletagmanager.com/gtm.js?id=${gtmId}`}
				strategy="afterInteractive"
			/>
		</>
	);
};
