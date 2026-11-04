import { ArticleShort, Bigboard } from "@/dal/articles";
import type { ContactInfo } from "@/utils/contacts";
import { MenuClient } from "./MenuClient";

type MenuProps = {
	bigboards: Bigboard<ArticleShort>[];
	contactInfo: ContactInfo;
};

type MenuItem = {
	title: string;
	href: string;
};

const menuItems: MenuItem[] = [
	{
		title: "Статьи",
		href: "/articles",
	},
	{
		title: "О Нас",
		href: "/#about-us-section",
	},
	{
		title: "Контакты",
		href: "/#footer-section",
	},
];

export const Menu = ({ bigboards, contactInfo }: MenuProps) => {
	const sortedBigboards = [...bigboards].sort(
		(a, b) => a.menuOrder - b.menuOrder,
	);

	const menuItemsDynamic = sortedBigboards
		.filter(
			(bigboard) =>
				!!bigboard.article && typeof bigboard.article.path === "string",
		)
		.map((bigboard) => ({
			title: bigboard.menuName,
			href: `/#${bigboard.article.path}`,
		}));

	const currentMenu = [
		{ title: "Главная", href: "/#home" },
		...menuItemsDynamic,
		...menuItems,
	];

	const { phone, phoneFormatted, whatsappUrl, telegramUrl } = contactInfo;
	return (
		<MenuClient
			menuItems={currentMenu}
			contactInfo={{ phone, phoneFormatted, whatsappUrl, telegramUrl }}
		/>
	);
};
