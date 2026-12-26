# Next.js on Vercel with Neon Postgres

Willowia needs a running server, because assistants connect to it over MCP. It runs as a Next.js app on Vercel, with data and images in Neon, close to Frankfurt where the plans allow it. Both stay on their free plans. Neon's paid plan would raise the restore window of the whole database from 6 hours to 7 days, but card history, the trash and a daily copy already cover what that is for; at worst the changes of the last day are lost. A daily copy goes to a private GitHub repository, never to the public one.

Rejected:

- **GitHub Pages**: serves static files only.
- **Supabase**: the free plan pauses after about a week of low activity and has no backups; the next plan costs $25 a month.
- **Cloudflare R2 for the daily copies**: 10 GB free, but it needs another account with a payment card. A private repository needs neither, and unchanged pictures are not stored twice. GitHub advises staying under 1 GB, so R2 is the next step when the copies reach that size.
- **Cloudflare Workers with D1**: the free plan allows 10 ms of CPU per request, which server rendering and login can exceed, and D1 ties the data layer to one vendor.

Vercel's free plan is for non-commercial use, so charging money means a paid plan or a move. Its terms also allow training AI on content unless the team opts out, so we opt out.

How production, previews and tests are kept apart is in [0005](0005-two-databases-and-a-local-one.md).
