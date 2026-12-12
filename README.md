# Tecviziq website

Next.js 16 + Tailwind CSS 4 site for Tecviziq. Technology. Vision. Intelligence.

## Run locally
```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

## Where to edit
- **All copy, services, case studies, stats, contact details:** `src/lib/site.ts` (search for `TODO`)
- **Brand colours and fonts:** `src/app/globals.css` (`@theme` block) and `src/app/layout.tsx`
- **Logo:** `src/components/Logo.tsx` (text version for now; swap in `/public/logo.svg`)
- **Hero video:** add `/public/hero.mp4` and uncomment the `<video>` line in `src/app/page.tsx`

## Pages
`/` · `/services` · `/services/[slug]` · `/work` · `/work/[slug]` · `/about` · `/contact`

## Deploy
Import the GitHub repo in Vercel. No environment variables needed.
