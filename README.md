# Utirekha

A browser-first collection of 34 online utilities built with React, TypeScript and Vite.

## Stack
- React + TypeScript + Vite
- React Router
- Tailwind CSS configuration with a custom black-and-white design system
- Browser APIs for local processing, Web Crypto for security-related tools
- QR rendering in the browser with the `qrcode` package

## Development
```bash
npm install
npm run dev
```

## Quality checks
```bash
npm run typecheck
npm run build
```

## Privacy model
Tool inputs are processed in the browser. The current site does not require accounts, create user profiles, or persist tool content to a database. Do not add shared Supabase tables for ordinary utility processing.

## Deployment
Cloudflare Pages build command: `npm run build`
Build output directory: `dist`
Production branch: `main`

## Production deployment

Production site: https://utirekha.pages.dev

## Advertising

Adsterra placements are integrated through `src/components/AdsterraIntegration.tsx`.
Optional advertising scripts load only after the visitor accepts advertising. The footer
contains an **Ad settings** control so visitors can change their choice. Rejecting ads
keeps the utility tools available and prevents the Adsterra scripts from loading.

The integration uses the publisher-provided banner, native, smartlink, popunder and
social-bar placements. Utility workspace routes are intentionally kept free of
banner and native ad placements. See [the integration notes](docs/ADSTERRA-INTEGRATION.md)
for the placement map and verification checklist.
