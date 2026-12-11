This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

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

```
elab-chemicals-web
├─ AGENTS.md
├─ batch1.txt
├─ batch2.txt
├─ db
│  ├─ mysql-schema.sql
│  └─ schema.sql
├─ elab chemical logo-01.svg
├─ eslint.config.mjs
├─ next.config.ts
├─ package-lock.json
├─ package.json
├─ public
│  ├─ docs
│  ├─ file.svg
│  ├─ globe.svg
│  ├─ images
│  │  ├─ categories
│  │  │  ├─ antibacterial-hand-soap-sanitizer-personal-hygiene.webp
│  │  │  ├─ commercial-floor-carpet-housekeeping-cleaner.webp
│  │  │  ├─ commercial-hospitality-laundry-detergents.webp
│  │  │  ├─ commercial-kitchen-warewashing-detergent-kenya.webp
│  │  │  ├─ dairy-brewery-cip-sip-stainless-tanks-sanitizer.webp
│  │  │  ├─ food-grade-conveyor-chain-lubricants-kenya.webp
│  │  │  └─ industrial-boiler-cooling-water-treatment-lab.webp
│  │  ├─ elab-logo.jpg
│  │  ├─ elab-logo.svg
│  │  └─ hero
│  │     ├─ boiler-cooling-tower-process-water-treatment-kenya.webp
│  │     ├─ dairy-beverage-cip-sip-sanitizers-kenya.webp
│  │     └─ elab-chemicals-industrial-hygiene-sanitation-kenya.webp
│  ├─ next.svg
│  ├─ vercel.svg
│  └─ window.svg
├─ README.md
├─ src
│  ├─ app
│  │  ├─ about
│  │  │  └─ page.tsx
│  │  ├─ admin
│  │  │  ├─ accept-invite
│  │  │  │  └─ page.tsx
│  │  │  ├─ page.tsx
│  │  │  └─ reset-password
│  │  │     └─ page.tsx
│  │  ├─ api
│  │  │  ├─ admin
│  │  │  │  ├─ accept-invite
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ activity
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ articles
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ flags
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ forgot-password
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ invites
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ login
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ logout
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ products
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ profile
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ quotes
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ reset-password
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ site
│  │  │  │  │  └─ route.ts
│  │  │  │  └─ users
│  │  │  │     └─ route.ts
│  │  │  ├─ contact
│  │  │  │  └─ route.ts
│  │  │  ├─ og
│  │  │  │  └─ product
│  │  │  │     └─ [slug]
│  │  │  │        └─ route.tsx
│  │  │  ├─ rfq
│  │  │  │  └─ route.ts
│  │  │  ├─ views
│  │  │  │  └─ route.ts
│  │  │  └─ webhooks
│  │  │     └─ email-status
│  │  │        └─ route.ts
│  │  ├─ blog
│  │  │  ├─ page.tsx
│  │  │  └─ [slug]
│  │  │     └─ page.tsx
│  │  ├─ contact
│  │  │  └─ page.tsx
│  │  ├─ error.tsx
│  │  ├─ globals.css
│  │  ├─ icon.svg
│  │  ├─ layout.tsx
│  │  ├─ news
│  │  │  └─ [slug]
│  │  │     └─ page.tsx
│  │  ├─ not-found.tsx
│  │  ├─ page.tsx
│  │  ├─ products
│  │  │  ├─ page.tsx
│  │  │  └─ [slug]
│  │  │     └─ page.tsx
│  │  ├─ robots.ts
│  │  └─ sitemap.ts
│  ├─ components
│  │  ├─ about
│  │  │  └─ CodeOfConductReader.tsx
│  │  ├─ admin
│  │  │  ├─ AcceptInviteClient.tsx
│  │  │  ├─ AdminDashboardClient.tsx
│  │  │  ├─ AdminLoginForm.tsx
│  │  │  ├─ ResetPasswordClient.tsx
│  │  │  └─ tabs
│  │  │     ├─ AdminCatalogTab.tsx
│  │  │     ├─ AdminEditorialTab.tsx
│  │  │     ├─ AdminQuotesTab.tsx
│  │  │     ├─ AdminSiteAndNavTabs.tsx
│  │  │     └─ AdminTeamAndProfileTabs.tsx
│  │  ├─ catalog
│  │  │  ├─ FactSheetActions.tsx
│  │  │  ├─ FactSheetQuoteBox.tsx
│  │  │  └─ ProductCatalogueClient.tsx
│  │  ├─ contact
│  │  │  └─ ContactFormClient.tsx
│  │  ├─ home
│  │  │  ├─ CategoryCarousel.tsx
│  │  │  ├─ HeroSlider.tsx
│  │  │  └─ home-data.ts
│  │  ├─ layout
│  │  │  ├─ Footer.tsx
│  │  │  ├─ Header.tsx
│  │  │  ├─ MegaMenu.tsx
│  │  │  ├─ navigation-data.ts
│  │  │  └─ SiteChrome.tsx
│  │  ├─ news
│  │  │  ├─ ArticleShareBar.tsx
│  │  │  └─ ArticleViewBeacon.tsx
│  │  ├─ rfq
│  │  │  └─ QuoteBasketDrawer.tsx
│  │  └─ ui
│  │     ├─ BrandLogo.tsx
│  │     └─ CurrentYear.tsx
│  ├─ features
│  │  ├─ about
│  │  │  └─ code-of-conduct-data.ts
│  │  ├─ admin
│  │  │  ├─ auth-store.ts
│  │  │  ├─ editorial.ts
│  │  │  ├─ ledger.ts
│  │  │  ├─ rbac.ts
│  │  │  ├─ webhooks.ts
│  │  │  └─ __tests__
│  │  │     └─ ledger.test.ts
│  │  ├─ catalog
│  │  │  ├─ products-data.ts
│  │  │  ├─ schema.ts
│  │  │  ├─ search.ts
│  │  │  └─ taxonomy.ts
│  │  └─ rfq
│  │     ├─ QuoteBasketContext.tsx
│  │     └─ schema.ts
│  └─ lib
│     └─ debounce.ts
└─ tsconfig.json

```
```
elab-chemicals-web
├─ AGENTS.md
├─ batch1.txt
├─ batch2.txt
├─ db
│  ├─ mysql-schema.sql
│  └─ schema.sql
├─ elab chemical logo-01.svg
├─ eslint.config.mjs
├─ next.config.ts
├─ package-lock.json
├─ package.json
├─ public
│  ├─ docs
│  ├─ file.svg
│  ├─ globe.svg
│  ├─ images
│  │  ├─ categories
│  │  │  ├─ antibacterial-hand-soap-sanitizer-personal-hygiene.webp
│  │  │  ├─ commercial-floor-carpet-housekeeping-cleaner.webp
│  │  │  ├─ commercial-hospitality-laundry-detergents.webp
│  │  │  ├─ commercial-kitchen-warewashing-detergent-kenya.webp
│  │  │  ├─ dairy-brewery-cip-sip-stainless-tanks-sanitizer.webp
│  │  │  ├─ food-grade-conveyor-chain-lubricants-kenya.webp
│  │  │  └─ industrial-boiler-cooling-water-treatment-lab.webp
│  │  ├─ elab-logo.jpg
│  │  ├─ elab-logo.svg
│  │  └─ hero
│  │     ├─ boiler-cooling-tower-process-water-treatment-kenya.webp
│  │     ├─ dairy-beverage-cip-sip-sanitizers-kenya.webp
│  │     └─ elab-chemicals-industrial-hygiene-sanitation-kenya-v2.webp
│  ├─ next.svg
│  ├─ vercel.svg
│  └─ window.svg
├─ README.md
├─ src
│  ├─ app
│  │  ├─ about
│  │  │  └─ page.tsx
│  │  ├─ admin
│  │  │  ├─ accept-invite
│  │  │  │  └─ page.tsx
│  │  │  ├─ page.tsx
│  │  │  └─ reset-password
│  │  │     └─ page.tsx
│  │  ├─ api
│  │  │  ├─ admin
│  │  │  │  ├─ accept-invite
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ activity
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ articles
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ flags
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ forgot-password
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ invites
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ login
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ logout
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ media
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ products
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ profile
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ quotes
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ reset-password
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ site
│  │  │  │  │  └─ route.ts
│  │  │  │  └─ users
│  │  │  │     └─ route.ts
│  │  │  ├─ contact
│  │  │  │  └─ route.ts
│  │  │  ├─ og
│  │  │  │  └─ product
│  │  │  │     └─ [slug]
│  │  │  │        └─ route.tsx
│  │  │  ├─ rfq
│  │  │  │  └─ route.ts
│  │  │  ├─ views
│  │  │  │  └─ route.ts
│  │  │  └─ webhooks
│  │  │     └─ email-status
│  │  │        └─ route.ts
│  │  ├─ blog
│  │  │  ├─ page.tsx
│  │  │  └─ [slug]
│  │  │     └─ page.tsx
│  │  ├─ contact
│  │  │  └─ page.tsx
│  │  ├─ error.tsx
│  │  ├─ globals.css
│  │  ├─ icon.svg
│  │  ├─ layout.tsx
│  │  ├─ news
│  │  │  └─ [slug]
│  │  │     └─ page.tsx
│  │  ├─ not-found.tsx
│  │  ├─ page.tsx
│  │  ├─ products
│  │  │  ├─ page.tsx
│  │  │  └─ [slug]
│  │  │     └─ page.tsx
│  │  ├─ robots.ts
│  │  └─ sitemap.ts
│  ├─ components
│  │  ├─ about
│  │  │  └─ CodeOfConductReader.tsx
│  │  ├─ admin
│  │  │  ├─ AcceptInviteClient.tsx
│  │  │  ├─ AdminDashboardClient.tsx
│  │  │  ├─ AdminLoginForm.tsx
│  │  │  ├─ ResetPasswordClient.tsx
│  │  │  └─ tabs
│  │  │     ├─ AdminCatalogTab.tsx
│  │  │     ├─ AdminEditorialTab.tsx
│  │  │     ├─ AdminQuotesTab.tsx
│  │  │     ├─ AdminSiteAndNavTabs.tsx
│  │  │     └─ AdminTeamAndProfileTabs.tsx
│  │  ├─ catalog
│  │  │  ├─ FactSheetActions.tsx
│  │  │  ├─ FactSheetQuoteBox.tsx
│  │  │  └─ ProductCatalogueClient.tsx
│  │  ├─ contact
│  │  │  └─ ContactFormClient.tsx
│  │  ├─ home
│  │  │  ├─ CategoryCarousel.tsx
│  │  │  ├─ HeroSlider.tsx
│  │  │  └─ home-data.ts
│  │  ├─ layout
│  │  │  ├─ Footer.tsx
│  │  │  ├─ Header.tsx
│  │  │  ├─ MegaMenu.tsx
│  │  │  ├─ navigation-data.ts
│  │  │  └─ SiteChrome.tsx
│  │  ├─ news
│  │  │  ├─ ArticleShareBar.tsx
│  │  │  └─ ArticleViewBeacon.tsx
│  │  ├─ rfq
│  │  │  └─ QuoteBasketDrawer.tsx
│  │  └─ ui
│  │     ├─ BrandLogo.tsx
│  │     └─ CurrentYear.tsx
│  ├─ features
│  │  ├─ about
│  │  │  └─ code-of-conduct-data.ts
│  │  ├─ admin
│  │  │  ├─ auth-store.ts
│  │  │  ├─ editorial.ts
│  │  │  ├─ ledger.ts
│  │  │  ├─ rbac.ts
│  │  │  ├─ webhooks.ts
│  │  │  └─ __tests__
│  │  │     └─ ledger.test.ts
│  │  ├─ catalog
│  │  │  ├─ products-data.ts
│  │  │  ├─ schema.ts
│  │  │  ├─ search.ts
│  │  │  └─ taxonomy.ts
│  │  ├─ media
│  │  │  └─ validation.ts
│  │  └─ rfq
│  │     ├─ QuoteBasketContext.tsx
│  │     └─ schema.ts
│  └─ lib
│     └─ debounce.ts
├─ src - Shortcut.lnk
└─ tsconfig.json

```
```
elab-chemicals-web
├─ AGENTS.md
├─ db
│  ├─ mysql-schema.sql
│  └─ schema.sql
├─ elab chemical logo-01.svg
├─ eslint.config.mjs
├─ next.config.ts
├─ package-lock.json
├─ package.json
├─ public
│  ├─ docs
│  ├─ file.svg
│  ├─ globe.svg
│  ├─ images
│  │  ├─ categories
│  │  │  ├─ antibacterial-hand-soap-sanitizer-personal-hygiene.webp
│  │  │  ├─ commercial-floor-carpet-housekeeping-cleaner.webp
│  │  │  ├─ commercial-hospitality-laundry-detergents.webp
│  │  │  ├─ commercial-kitchen-warewashing-detergent-kenya.webp
│  │  │  ├─ dairy-brewery-cip-sip-stainless-tanks-sanitizer.webp
│  │  │  ├─ food-grade-conveyor-chain-lubricants-kenya.webp
│  │  │  └─ industrial-boiler-cooling-water-treatment-lab.webp
│  │  ├─ elab-logo.jpg
│  │  ├─ elab-logo.svg
│  │  └─ hero
│  │     ├─ boiler-cooling-tower-process-water-treatment-kenya.webp
│  │     ├─ dairy-beverage-cip-sip-sanitizers-kenya.webp
│  │     └─ elab-chemicals-industrial-hygiene-sanitation-kenya-v2.webp
│  ├─ next.svg
│  ├─ vercel.svg
│  └─ window.svg
├─ README.md
├─ scripts
│  └─ check-admin-exports.mjs
├─ src
│  ├─ app
│  │  ├─ about
│  │  │  └─ page.tsx
│  │  ├─ admin
│  │  │  ├─ accept-invite
│  │  │  │  └─ page.tsx
│  │  │  ├─ page.tsx
│  │  │  └─ reset-password
│  │  │     └─ page.tsx
│  │  ├─ api
│  │  │  ├─ admin
│  │  │  │  ├─ accept-invite
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ activity
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ articles
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ flags
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ forgot-password
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ invites
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ login
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ logout
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ media
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ products
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ profile
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ quotes
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ reset-password
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ site
│  │  │  │  │  └─ route.ts
│  │  │  │  └─ users
│  │  │  │     └─ route.ts
│  │  │  ├─ contact
│  │  │  │  └─ route.ts
│  │  │  ├─ og
│  │  │  │  └─ product
│  │  │  │     └─ [slug]
│  │  │  │        └─ route.tsx
│  │  │  ├─ rfq
│  │  │  │  └─ route.ts
│  │  │  ├─ views
│  │  │  │  └─ route.ts
│  │  │  └─ webhooks
│  │  │     └─ email-status
│  │  │        └─ route.ts
│  │  ├─ blog
│  │  │  ├─ page.tsx
│  │  │  └─ [slug]
│  │  │     └─ page.tsx
│  │  ├─ contact
│  │  │  └─ page.tsx
│  │  ├─ error.tsx
│  │  ├─ globals.css
│  │  ├─ icon.svg
│  │  ├─ layout.tsx
│  │  ├─ news
│  │  │  └─ [slug]
│  │  │     └─ page.tsx
│  │  ├─ not-found.tsx
│  │  ├─ page.tsx
│  │  ├─ products
│  │  │  ├─ page.tsx
│  │  │  └─ [slug]
│  │  │     └─ page.tsx
│  │  ├─ robots.ts
│  │  └─ sitemap.ts
│  ├─ components
│  │  ├─ about
│  │  │  └─ CodeOfConductReader.tsx
│  │  ├─ admin
│  │  │  ├─ AcceptInviteClient.tsx
│  │  │  ├─ AdminDashboardClient.tsx
│  │  │  ├─ AdminLoginForm.tsx
│  │  │  ├─ ResetPasswordClient.tsx
│  │  │  └─ tabs
│  │  │     ├─ AdminCatalogTab.tsx
│  │  │     ├─ AdminEditorialTab.tsx
│  │  │     ├─ AdminQuotesTab.tsx
│  │  │     ├─ AdminSiteAndNavTabs.tsx
│  │  │     └─ AdminTeamAndProfileTabs.tsx
│  │  ├─ catalog
│  │  │  ├─ FactSheetActions.tsx
│  │  │  ├─ FactSheetQuoteBox.tsx
│  │  │  └─ ProductCatalogueClient.tsx
│  │  ├─ contact
│  │  │  └─ ContactFormClient.tsx
│  │  ├─ home
│  │  │  ├─ CategoryCarousel.tsx
│  │  │  ├─ HeroSlider.tsx
│  │  │  └─ home-data.ts
│  │  ├─ layout
│  │  │  ├─ Footer.tsx
│  │  │  ├─ Header.tsx
│  │  │  ├─ MegaMenu.tsx
│  │  │  ├─ navigation-data.ts
│  │  │  └─ SiteChrome.tsx
│  │  ├─ news
│  │  │  ├─ ArticleShareBar.tsx
│  │  │  └─ ArticleViewBeacon.tsx
│  │  ├─ rfq
│  │  │  └─ QuoteBasketDrawer.tsx
│  │  └─ ui
│  │     ├─ BrandLogo.tsx
│  │     └─ CurrentYear.tsx
│  ├─ features
│  │  ├─ about
│  │  │  └─ code-of-conduct-data.ts
│  │  ├─ admin
│  │  │  ├─ auth-store.ts
│  │  │  ├─ editorial.ts
│  │  │  ├─ ledger.ts
│  │  │  ├─ rbac.ts
│  │  │  ├─ webhooks.ts
│  │  │  └─ __tests__
│  │  │     └─ ledger.test.ts
│  │  ├─ catalog
│  │  │  ├─ products-data.ts
│  │  │  ├─ schema.ts
│  │  │  ├─ search.ts
│  │  │  └─ taxonomy.ts
│  │  ├─ media
│  │  │  └─ validation.ts
│  │  └─ rfq
│  │     ├─ QuoteBasketContext.tsx
│  │     └─ schema.ts
│  └─ lib
│     ├─ debounce.ts
│     ├─ menu-migration.test.ts
│     └─ menu-migration.ts
└─ tsconfig.json

```
```
elab-chemicals-web
├─ AGENTS.md
├─ db
│  ├─ mysql-schema.sql
│  └─ schema.sql
├─ elab chemical logo-01.svg
├─ eslint.config.mjs
├─ next.config.ts
├─ package-lock.json
├─ package.json
├─ public
│  ├─ docs
│  └─ images
│     ├─ categories
│     │  ├─ antibacterial-hand-soap-sanitizer-personal-hygiene.webp
│     │  ├─ commercial-floor-carpet-housekeeping-cleaner.webp
│     │  ├─ commercial-hospitality-laundry-detergents.webp
│     │  ├─ commercial-kitchen-warewashing-detergent-kenya.webp
│     │  ├─ dairy-brewery-cip-sip-stainless-tanks-sanitizer.webp
│     │  ├─ food-grade-conveyor-chain-lubricants-kenya.webp
│     │  └─ industrial-boiler-cooling-water-treatment-lab.webp
│     ├─ elab-logo.jpg
│     ├─ elab-logo.svg
│     └─ hero
│        ├─ boiler-cooling-tower-process-water-treatment-kenya.webp
│        ├─ dairy-beverage-cip-sip-sanitizers-kenya.webp
│        └─ elab-chemicals-industrial-hygiene-sanitation-kenya-v2.webp
├─ README.md
├─ scripts
│  ├─ check-admin-exports.mjs
│  └─ check-lucide-icons.mjs
├─ src
│  ├─ app
│  │  ├─ about
│  │  │  └─ page.tsx
│  │  ├─ admin
│  │  │  ├─ accept-invite
│  │  │  │  └─ page.tsx
│  │  │  ├─ page.tsx
│  │  │  └─ reset-password
│  │  │     └─ page.tsx
│  │  ├─ api
│  │  │  ├─ admin
│  │  │  │  ├─ accept-invite
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ activity
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ articles
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ flags
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ forgot-password
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ invites
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ login
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ logout
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ media
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ products
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ profile
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ quotes
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ reset-password
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ site
│  │  │  │  │  └─ route.ts
│  │  │  │  └─ users
│  │  │  │     └─ route.ts
│  │  │  ├─ analytics
│  │  │  │  └─ pageview
│  │  │  │     └─ route.ts
│  │  │  ├─ contact
│  │  │  │  └─ route.ts
│  │  │  ├─ og
│  │  │  │  └─ product
│  │  │  │     └─ [slug]
│  │  │  │        └─ route.tsx
│  │  │  ├─ rfq
│  │  │  │  └─ route.ts
│  │  │  ├─ views
│  │  │  │  └─ route.ts
│  │  │  └─ webhooks
│  │  │     └─ email-status
│  │  │        └─ route.ts
│  │  ├─ blog
│  │  │  ├─ page.tsx
│  │  │  └─ [slug]
│  │  │     └─ page.tsx
│  │  ├─ code-of-conduct
│  │  │  └─ page.tsx
│  │  ├─ contact
│  │  │  └─ page.tsx
│  │  ├─ error.tsx
│  │  ├─ globals.css
│  │  ├─ icon.svg
│  │  ├─ layout.tsx
│  │  ├─ news
│  │  │  └─ [slug]
│  │  │     └─ page.tsx
│  │  ├─ not-found.tsx
│  │  ├─ page.tsx
│  │  ├─ products
│  │  │  ├─ page.tsx
│  │  │  └─ [slug]
│  │  │     └─ page.tsx
│  │  ├─ robots.ts
│  │  └─ sitemap.ts
│  ├─ components
│  │  ├─ about
│  │  │  └─ CodeOfConductReader.tsx
│  │  ├─ admin
│  │  │  ├─ AcceptInviteClient.tsx
│  │  │  ├─ AdminDashboardClient.tsx
│  │  │  ├─ AdminLoginForm.tsx
│  │  │  ├─ AssetPickerField.tsx
│  │  │  ├─ ResetPasswordClient.tsx
│  │  │  └─ tabs
│  │  │     ├─ AdminCatalogTab.tsx
│  │  │     ├─ AdminEditorialTab.tsx
│  │  │     ├─ AdminNavigationTab.tsx
│  │  │     ├─ AdminQuotesTab.tsx
│  │  │     ├─ AdminSiteAndNavTabs.tsx
│  │  │     ├─ AdminSiteTab.tsx
│  │  │     └─ AdminTeamAndProfileTabs.tsx
│  │  ├─ catalog
│  │  │  ├─ FactSheetActions.tsx
│  │  │  ├─ FactSheetQuoteBox.tsx
│  │  │  ├─ ProductCatalogueClient.tsx
│  │  │  └─ ProductGallery.tsx
│  │  ├─ contact
│  │  │  └─ ContactFormClient.tsx
│  │  ├─ home
│  │  │  ├─ CategoryCarousel.tsx
│  │  │  ├─ HeroSlider.tsx
│  │  │  └─ home-data.ts
│  │  ├─ layout
│  │  │  ├─ Footer.tsx
│  │  │  ├─ Header.tsx
│  │  │  ├─ MegaMenu.tsx
│  │  │  ├─ navigation-data.ts
│  │  │  └─ SiteChrome.tsx
│  │  ├─ news
│  │  │  ├─ ArticleShareBar.tsx
│  │  │  └─ ArticleViewBeacon.tsx
│  │  ├─ rfq
│  │  │  └─ QuoteBasketDrawer.tsx
│  │  └─ ui
│  │     ├─ BrandLogo.tsx
│  │     ├─ CurrentYear.tsx
│  │     ├─ PageViewBeacon.tsx
│  │     └─ Skeleton.tsx
│  ├─ features
│  │  ├─ about
│  │  │  └─ code-of-conduct-data.ts
│  │  ├─ admin
│  │  │  ├─ auth-store.ts
│  │  │  ├─ editorial.ts
│  │  │  ├─ ledger.ts
│  │  │  ├─ rbac.ts
│  │  │  ├─ site-defaults.ts
│  │  │  ├─ webhooks.ts
│  │  │  └─ __tests__
│  │  │     └─ ledger.test.ts
│  │  ├─ catalog
│  │  │  ├─ data
│  │  │  │  ├─ hygiene-housekeeping.ts
│  │  │  │  └─ industrial-laundry.ts
│  │  │  ├─ products-data.ts
│  │  │  ├─ schema.ts
│  │  │  ├─ search.ts
│  │  │  └─ taxonomy.ts
│  │  ├─ media
│  │  │  └─ validation.ts
│  │  └─ rfq
│  │     ├─ QuoteBasketContext.tsx
│  │     └─ schema.ts
│  └─ lib
│     └─ debounce.ts
└─ tsconfig.json

```
```
elab-chemicals-web
├─ AGENTS.md
├─ data
│  └─ cms-state.json
├─ db
│  ├─ mysql-schema.sql
│  └─ schema.sql
├─ elab chemical logo-01.svg
├─ eslint.config.mjs
├─ next.config.ts
├─ package-lock.json
├─ package.json
├─ public
│  ├─ docs
│  │  └─ conduct
│  │     └─ code-of-conduct-elab-2022-mxfyc70q.pdf
│  └─ images
│     ├─ about
│     │  ├─ elab-chemicals-quality-control-titration-formulation-lab-ken-mxfylp98.webp
│     │  ├─ elab-chemicals-sustainable-industrial-hygiene-solutions-keny-mxfysfg4.webp
│     │  └─ elab-chemicals-thika-bulk-industrial-chemical-storage-silos-mxfylun4.webp
│     ├─ categories
│     │  ├─ antibacterial-hand-soap-sanitizer-personal-hygiene.webp
│     │  ├─ commercial-floor-carpet-housekeeping-cleaner.webp
│     │  ├─ commercial-hospitality-laundry-detergents.webp
│     │  ├─ commercial-kitchen-warewashing-detergent-kenya.webp
│     │  ├─ dairy-brewery-cip-sip-stainless-tanks-sanitizer.webp
│     │  ├─ foam-cleaning-cop-high-cling-detergent-kenya.webp
│     │  ├─ food-grade-conveyor-chain-lubricants-kenya.webp
│     │  ├─ industrial-boiler-cooling-water-treatment-lab.webp
│     │  ├─ industrial-drilling-additives-foamers-polymers-kenya.webp
│     │  └─ on-site-hygiene-audit-chemical-dosing-validation-kenya.webp
│     ├─ elab-logo.jpg
│     ├─ elab-logo.svg
│     └─ hero
│        ├─ boiler-cooling-tower-process-water-treatment-kenya.webp
│        ├─ dairy-beverage-cip-sip-sanitizers-kenya.webp
│        └─ elab-chemicals-industrial-hygiene-sanitation-kenya-v2.webp
├─ rc
│  └─ app
│     └─ layout.tsx
├─ README.md
├─ scripts
│  ├─ check-admin-exports.mjs
│  └─ check-lucide-icons.mjs
├─ src
│  ├─ app
│  │  ├─ about
│  │  │  └─ page.tsx
│  │  ├─ admin
│  │  │  ├─ accept-invite
│  │  │  │  └─ page.tsx
│  │  │  ├─ page.tsx
│  │  │  └─ reset-password
│  │  │     └─ page.tsx
│  │  ├─ api
│  │  │  ├─ admin
│  │  │  │  ├─ accept-invite
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ activity
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ articles
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ flags
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ forgot-password
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ invites
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ login
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ logout
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ media
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ products
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ profile
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ quotes
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ reset-password
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ site
│  │  │  │  │  └─ route.ts
│  │  │  │  └─ users
│  │  │  │     └─ route.ts
│  │  │  ├─ analytics
│  │  │  │  └─ pageview
│  │  │  │     └─ route.ts
│  │  │  ├─ contact
│  │  │  │  └─ route.ts
│  │  │  ├─ og
│  │  │  │  ├─ product
│  │  │  │  │  └─ [slug]
│  │  │  │  │     └─ route.tsx
│  │  │  │  └─ site
│  │  │  │     └─ route.tsx
│  │  │  ├─ rfq
│  │  │  │  └─ route.ts
│  │  │  ├─ views
│  │  │  │  └─ route.ts
│  │  │  └─ webhooks
│  │  │     └─ email-status
│  │  │        └─ route.ts
│  │  ├─ blog
│  │  │  ├─ page.tsx
│  │  │  └─ [slug]
│  │  │     └─ page.tsx
│  │  ├─ code-of-conduct
│  │  │  └─ page.tsx
│  │  ├─ contact
│  │  │  └─ page.tsx
│  │  ├─ error.tsx
│  │  ├─ globals.css
│  │  ├─ icon.svg
│  │  ├─ layout.tsx
│  │  ├─ news
│  │  │  └─ [slug]
│  │  │     └─ page.tsx
│  │  ├─ not-found.tsx
│  │  ├─ page.tsx
│  │  ├─ products
│  │  │  ├─ page.tsx
│  │  │  └─ [slug]
│  │  │     └─ page.tsx
│  │  ├─ robots.ts
│  │  └─ sitemap.ts
│  ├─ components
│  │  ├─ about
│  │  │  └─ CodeOfConductReader.tsx
│  │  ├─ admin
│  │  │  ├─ AcceptInviteClient.tsx
│  │  │  ├─ AdminDashboardClient.tsx
│  │  │  ├─ AdminLoginForm.tsx
│  │  │  ├─ AssetPickerField.tsx
│  │  │  ├─ ResetPasswordClient.tsx
│  │  │  └─ tabs
│  │  │     ├─ AdminCatalogTab.tsx
│  │  │     ├─ AdminEditorialTab.tsx
│  │  │     ├─ AdminNavigationTab.tsx
│  │  │     ├─ AdminQuotesTab.tsx
│  │  │     ├─ AdminSiteAndNavTabs.tsx
│  │  │     ├─ AdminSiteTab.tsx
│  │  │     └─ AdminTeamAndProfileTabs.tsx
│  │  ├─ catalog
│  │  │  ├─ FactSheetActions.tsx
│  │  │  ├─ FactSheetQuoteBox.tsx
│  │  │  ├─ ProductCatalogueClient.tsx
│  │  │  └─ ProductGallery.tsx
│  │  ├─ contact
│  │  │  └─ ContactFormClient.tsx
│  │  ├─ home
│  │  │  ├─ CategoryCarousel.tsx
│  │  │  ├─ HeroSlider.tsx
│  │  │  └─ home-data.ts
│  │  ├─ layout
│  │  │  ├─ Footer.tsx
│  │  │  ├─ Header.tsx
│  │  │  ├─ MegaMenu.tsx
│  │  │  ├─ navigation-data.ts
│  │  │  └─ SiteChrome.tsx
│  │  ├─ news
│  │  │  ├─ ArticleShareBar.tsx
│  │  │  └─ ArticleViewBeacon.tsx
│  │  ├─ rfq
│  │  │  └─ QuoteBasketDrawer.tsx
│  │  └─ ui
│  │     ├─ BrandLogo.tsx
│  │     ├─ CurrentYear.tsx
│  │     ├─ PageViewBeacon.tsx
│  │     ├─ PrintBrandLayer.tsx
│  │     ├─ ShareMenu.tsx
│  │     └─ Skeleton.tsx
│  ├─ features
│  │  ├─ about
│  │  │  └─ code-of-conduct-data.ts
│  │  ├─ admin
│  │  │  ├─ auth-store.ts
│  │  │  ├─ editorial.ts
│  │  │  ├─ ledger.ts
│  │  │  ├─ persistence.ts
│  │  │  ├─ rbac.ts
│  │  │  ├─ site-defaults.ts
│  │  │  ├─ webhooks.ts
│  │  │  └─ __tests__
│  │  │     ├─ ledger.test.ts
│  │  │     └─ media.test.ts
│  │  ├─ catalog
│  │  │  ├─ data
│  │  │  │  ├─ hygiene-housekeeping.ts
│  │  │  │  └─ industrial-laundry.ts
│  │  │  ├─ products-data.ts
│  │  │  ├─ schema.ts
│  │  │  ├─ search.ts
│  │  │  └─ taxonomy.ts
│  │  ├─ media
│  │  │  └─ validation.ts
│  │  └─ rfq
│  │     ├─ QuoteBasketContext.tsx
│  │     └─ schema.ts
│  └─ lib
│     └─ debounce.ts
└─ tsconfig.json

```