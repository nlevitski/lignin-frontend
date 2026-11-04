This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Контакты двух сайтов

В Strapi: **Content Manager → Контакты сайтов → запись с нужным `site`**.
Телефон, его отображение, email, организация, страна и ссылки на соцсети
редактируются отдельно для `lignin.by` и `ligninsorbent.ru`. Пустая ссылка
скрывает соответствующую иконку. `showCountry` управляет подписью страны в подвале.

Первоначальные страницы формируются при сборке (SSG). Затем сервер Next.js
загружает контакты через `/api/site-contacts` с фильтром `site` и кеширует
данные с `next.revalidate: 60` (ISR). Меню, подвал и название организации
в разметке статей используют одни контакты соответствующего домена.

После изменения контактов пересборка не нужна. Когда кеш старше 60 секунд,
следующий запрос запускает фоновое обновление; этот запрос ещё может получить
предыдущую версию, а следующие загрузки — обновлённую. При отсутствии посетителей
обновление ждёт следующего запроса. Уже открытая вкладка сама не перезагружается.
Запросы в Strapi выполняются на сервере, а не в браузере. Если админка недоступна
или контакты некорректны, ISR сохраняет предыдущую успешную страницу.

Обновлять нужно сначала `lignin-service`: первый запуск автоматически создаёт
две записи из прежних контактов и разрешает только публичное чтение.
Миграция не перезаписывает изменения редактора при перезапусках.
Если записи нет, есть дубликат или данные некорректны, сборка останавливается.
Для админских ролей с ограниченными правами нужно разрешить доступ к новой коллекции.

Локально запустите Strapi, затем используйте `bun run dev:lignin` /
`bun run dev:ligninsorbent` или `bun run build:lignin:local` /
`bun run build:ligninsorbent:local`. Проверять ISR нужно на production-сборке
через `bun run start:lignin:local` / `bun run start:ligninsorbent:local`:
поведение кеша при `next dev` отличается. Проверки загрузки контактов:
`bun run test:contacts`.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
