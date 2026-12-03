import { Button } from '../button/Button';
import styles from './hero.module.scss';
import RichTextRenderer, { type RichTextContent } from '@/utils/RichTextRenderer';

type HeroProps = {
	content: RichTextContent;
};

export const Hero = ({ content }: HeroProps) => {
	return (
		<div className={styles.container}>
			<RichTextRenderer content={content} styles={styles} />
			<Button
				value={'Оставить заявку'}
				bold
				big
				href={'#feedback-section'}
				alpha50
			/>
		</div>
	);
};
