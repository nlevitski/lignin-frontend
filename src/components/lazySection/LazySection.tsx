"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type LazySectionProps = {
	children: ReactNode;
	threshold?: number;
};

export const LazySection = ({
	children,
	threshold = 0.1,
}: LazySectionProps) => {
	const ref = useRef<HTMLDivElement>(null);
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;

		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					setVisible(true);
					observer.disconnect();
				}
			},
			{ threshold },
		);

		observer.observe(el);
		return () => observer.disconnect();
	}, [threshold]);

	return <div ref={ref}>{visible ? children : null}</div>;
};
