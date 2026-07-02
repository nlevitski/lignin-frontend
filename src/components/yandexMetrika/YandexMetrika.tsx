"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";

type YandexMetrikaProps = {
	counterId?: string;
};

export const YandexMetrika = ({ counterId }: YandexMetrikaProps) => {
	const pathname = usePathname();

	useEffect(() => {
		if (pathname && counterId) {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const ym = (window as any).ym;
			if (typeof ym === "function") {
				ym("hit", pathname);
			}
		}
	}, [pathname, counterId]);

	if (!counterId) {
		return null;
	}

	return (
		<Script
			id={`yandex-metrika-${counterId}`}
			strategy="afterInteractive"
			dangerouslySetInnerHTML={{
				__html: `
					(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
					m[i].l=1*new Date();
					for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
					k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
					(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "${counterId}");

					ym(${counterId}, "init", {
						clickmap: true,
						trackLinks: true,
						accurateTrackBounce: true,
						webvisor: true
					});
				`,
			}}
		/>
	);
};
