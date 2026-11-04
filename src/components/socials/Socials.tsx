import styles from "./socials.module.scss";
import {
	Telegram,
	Whatsup,
	Instagram,
	Phone,
	Mail,
} from "@/components/icons/Socials";
import { LinkIcon } from "../linkIcon/LinkIcon";
import type { ContactInfo } from "@/utils/contacts";

export const Socials = ({ contactInfo }: { contactInfo: ContactInfo }) => {
	const icons = [
		{
			title: "Telegram",
			href: contactInfo.telegramUrl,
			icon: <Telegram />,
		},
		{
			title: "Whatsup",
			href: contactInfo.whatsappUrl,
			icon: <Whatsup />,
		},
		{
			title: "Instagram",
			href: contactInfo.instagramUrl,
			icon: <Instagram />,
		},
		{
			title: "Phone",
			href: `tel:${contactInfo.phone}`,
			icon: <Phone />,
		},
		{
			title: "Mail",
			href: `mailto:${contactInfo.email}`,
			icon: <Mail />,
		},
	];
	return (
		<div className={styles.panel}>
			{icons.map((iconEl) => {
				if (!iconEl.href) return null;
				return (
					<LinkIcon key={iconEl.title} href={iconEl.href}>
						{iconEl.icon}
					</LinkIcon>
				);
			})}
		</div>
	);
};
