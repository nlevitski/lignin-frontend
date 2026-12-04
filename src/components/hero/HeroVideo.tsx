'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './hero.module.scss';

const videoMedia = '(min-width: 961px) and (prefers-reduced-motion: no-preference)';

export function HeroVideo({ src, type }: { src: string; type: string }) {
	const videoRef = useRef<HTMLVideoElement>(null);
	const pausedByUser = useRef(false);
	const [hasFrame, setHasFrame] = useState(false);
	const [isPlaying, setIsPlaying] = useState(false);

	useEffect(() => {
		const video = videoRef.current;
		if (!video) return;

		const media = window.matchMedia(videoMedia);
		const handleMediaChange = () => {
			if (!media.matches) {
				video.pause();
			} else if (!pausedByUser.current) {
				if (video.currentSrc) {
					void video.play().catch(() => setIsPlaying(false));
				} else {
					// Select a source again if the initial viewport was too narrow.
					video.load();
				}
			}
		};

		if (!media.matches) {
			video.pause();
		} else if (!video.paused && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
			// Native autoplay can start before React attaches the playing handler.
			setHasFrame(true);
			setIsPlaying(true);
		}

		media.addEventListener('change', handleMediaChange);
		return () => media.removeEventListener('change', handleMediaChange);
	}, []);

	function showFallback() {
		setHasFrame(false);
		setIsPlaying(false);
	}

	function togglePlayback() {
		const video = videoRef.current;
		if (!video) return;
		pausedByUser.current = !video.paused;
		if (video.paused) {
			void video.play().catch(() => setIsPlaying(false));
		} else {
			video.pause();
		}
	}

	return (
		<div
			className={styles.videoLayer}
			data-hero-video=""
			data-hero-video-visible={hasFrame ? '' : undefined}
		>
			<video
				ref={videoRef}
				className={styles.video}
				aria-hidden="true"
				autoPlay
				muted
				loop
				playsInline
				preload="none"
				onPlaying={() => {
					setHasFrame(true);
					setIsPlaying(true);
				}}
				onPause={() => setIsPlaying(false)}
				onError={showFallback}
			>
				<source src={src} type={type} media={videoMedia} onError={showFallback} />
			</video>
			{hasFrame ? (
				<button
					type="button"
					className={styles.videoControl}
					aria-label={isPlaying ? 'Приостановить фоновое видео' : 'Воспроизвести фоновое видео'}
					onClick={togglePlayback}
				>
					{isPlaying ? 'Пауза' : 'Воспроизвести'}
				</button>
			) : null}
		</div>
	);
}
