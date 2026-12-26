# Next.js on Vercel with Neon Postgres

Willowia needs a running server, because assistants connect to it over MCP. It runs as a Next.js app on Vercel, with data and images in Neon, close to Frankfurt where the plans allow it. The budget is about one dollar a month, spent on a 7-day restore window. A daily copy goes to private storage, never to the public repository.

Rejected:

- **GitHub Pages**: serves static files only.
- **Supabase**: the free plan pauses after about a week of low activity and has no backups; the next plan costs $25 a month.
- **Cloudflare Workers with D1**: the free plan allows 10 ms of CPU per request, which server rendering and login can exceed, and D1 ties the data layer to one vendor.

Vercel's free plan is for non-commercial use, so charging money means a paid plan or a move.
