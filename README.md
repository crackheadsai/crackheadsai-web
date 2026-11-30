# crackheads.ai

The site is moving from Netlify to Vercel. Vercel serves the static landing page from `public/` and runs the functions in `api/`: the AI news feed (`/feed.json`, rewritten to `api/ai-news.js`), the meetup list (`api/events.js`), RSVPs (`api/rsvp.js`), and the weekday backup news job (`api/ai-news-refresh.js`, run by the schedule in `vercel.json`). The old Netlify functions in `netlify/` stay until the move is finished.

## Local development

Run `python3 -m http.server --directory public` from the repository root to preview the landing page. Run `vercel dev` to test the functions too. They use `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, and `CRON_SECRET` (a random password the backup news job checks). Set them in the Vercel project's environment variables; `vercel env pull` copies them to a local `.env`.

## Project notes

- [Edit and regenerate the landing page](docs/landing-page.md)
- [Ideas](docs/IDEAS.md)
- [Planned work](TODO/README.md)
- [Completed work](docs/DONE.md)
- [Website mockup](docs/website-mockup/index.html)
