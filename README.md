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
- **Hero:** shows an animated network by default. To use a showreel, put a short muted MP4 in `/public` and set `heroVideo` in `src/lib/site.ts`
- **Case studies:** in `projects` in `src/lib/site.ts`. Current ones are concepts (`concept: true`). Add real ones with `concept: false`
- **Share image:** `src/app/opengraph-image.png` (1200×630)

## Pages
`/` · `/services` · `/services/[slug]` · `/work` · `/work/[slug]` · `/about` · `/contact`

## Deploy
Import the GitHub repo in Vercel. Optional environment variables (see `.env.example`):
- `NEXT_PUBLIC_GA_ID`: Google Analytics 4 measurement ID
- `NEXT_PUBLIC_META_PIXEL_ID`: Meta Pixel ID

WhatsApp and email clicks are tracked as `generate_lead` (GA4) and `Lead` (Meta) events.
Sitemap and robots are at `/sitemap.xml` and `/robots.txt`.
