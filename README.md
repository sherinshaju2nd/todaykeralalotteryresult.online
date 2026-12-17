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

## Deploy (Vercel)

1. Create a Vercel project with this folder as the root directory (framework: Next.js).
2. Add the two Supabase variables. Optional: `CONTACT_EMAIL`, `GOOGLE_SITE_VERIFICATION`.
3. Add the domain todaykeralalotteryresult.online and make the bare domain primary (or set `SITE_URL` for `www`).
4. Submit `/sitemap.xml` in Google Search Console.
"# todaykeralalotteryresult.online" 
