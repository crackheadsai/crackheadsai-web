# crackheads.ai landing page

`public/index.html` is the whole site: a plain, hand-written static page. Edit it directly.

Sections, top to bottom: nav, hero, "What we build with" logo strip, Next meetup (RSVP), Latest in AI, footer.

- **Next meetup** reads `GET /api/events` and posts RSVPs to `POST /api/rsvp` (`api/events.js`, `api/rsvp.js`).
  Set the venue in `events.location` in Supabase. The page displays event times in Central Time and shows “To be announced” when the venue is blank.
- **Latest in AI** reads `/feed.json`, served by `api/ai-news.js` from Supabase and filled by the scheduled `api/ai-news-refresh.js`. News sources live in `lib/ai-news-sources.js`.
- Off the live hosts (crackheads.ai, *.vercel.app, localhost) both sections show clearly labeled sample content, so the page can be previewed anywhere.

The earlier gallery-poster version is still generated from `src/template.html` with `python3 src/gen.py src/template.html <output>`. It is no longer what `public/index.html` serves.
