import { Button } from '../button/Button';
import { HeroVideo } from './HeroVideo';
import styles from './hero.module.scss';
import RichTextRenderer, { type RichTextContent } from '@/utils/RichTextRenderer';

type HeroProps = {
	content: RichTextContent;
	video?: { url: string; mime: string } | null;
};

export const Hero = ({ content, video }: HeroProps) => {
	return (
		<div className={styles.container}>
			{video?.url ? <HeroVideo key={video.url} src={video.url} type={video.mime} /> : null}
			<RichTextRenderer content={content} styles={styles} />
			<Button
				value={'Оставить заявку'}
				className={styles.cta}
				bold
				big
				href={'#feedback-section'}
				alpha50
			/>
		</div>
	);
};
