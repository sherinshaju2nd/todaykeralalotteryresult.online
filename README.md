# todaykeralalotteryresult.online

Standalone Next.js website. Results are read (read-only) from Supabase with the publishable key.

- Site name, colours, search titles, FAQ and wording: `sites/config.ts`
- Styles: `app/globals.css`
- Logo, favicon and share image: `public/logo.*`, `public/icon-*.png`, `app/icon.png`, `app/apple-icon.png`, `app/favicon.ico`, `app/opengraph-image.jpg`
- Homepage layout: `components/home/TodayHome.tsx`

## Run locally

```
npm install
npm run dev      # http://localhost:3104
```

`.env.local` needs `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

## Languages

English is served at the root; Malayalam, Tamil, Hindi, Telugu, Kannada and Bengali live under
`/ml`, `/ta`, `/hi`, `/te`, `/kn` and `/bn` with the same page addresses. `proxy.ts` routes
both to `app/[lang]/...`.

- Text is translated by its English source: `t("Check ticket")` in the code, with the translation
  in `lib/i18n/dictionaries/<language>.json` (shared wording) or `sites/i18n/<language>.json`
  (this site's own wording from `sites/config.ts`). A missing entry shows the English text.
- `node scripts/extract-strings.mjs` lists every text that needs a translation.
- The terms, privacy policy and disclaimer are kept in English on every language, with a notice.

## Live updates

During the draw (1:55 PM to 5:00 PM IST) an open page re-reads today's result every 20 seconds.
It reads the same tables the main site writes to: `draw_results`, `draw_status` (Live / Complete
badge), `postponed_draws` (holiday and postponed notices) and `lotteries` (bumper date and time).
It does not open a realtime connection, so it never uses the main site's connection quota.

To preview another day locally: `PREVIEW_DATE=2026-10-02 npm run dev` (ignored in production).

## Daily refresh

`vercel.json` schedules two calls a day to `/api/cron/midnight`:

- 00:15 IST: rebuilds the pages that carry today's date (homepage title, yesterday page, sitemap,
  feed, today's draw page) so search engines never get yesterday's copy, then notifies search
  engines through IndexNow and the feed hub.
- 17:00 IST: the same after the draw, so the finished result is what gets crawled.

Set `CRON_SECRET` in Vercel or the route refuses every call. On Vercel's Hobby plan a cron can
fire up to an hour late. The IndexNow key is the `.txt` file in `public/`; keep it.

## Deploy (Vercel)

1. Create a Vercel project with this folder as the root directory (framework: Next.js).
2. Add the two Supabase variables and `CRON_SECRET`. Optional: `CONTACT_EMAIL`, `GOOGLE_SITE_VERIFICATION`.
   Canonical URLs use the `www` host; set `SITE_URL` only if the site is served from another origin.
3. Add the domain todaykeralalotteryresult.online with `www.todaykeralalotteryresult.online` as primary (the bare domain should redirect to it).
4. Submit `/sitemap.xml` in Google Search Console.
"# todaykeralalotteryresult.online" 
