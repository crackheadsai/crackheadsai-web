// Serves the "Latest in AI" section's data, read from Supabase.
// vercel.json rewrites /feed.json to this function, so the page's address doesn't change.
import { supabase } from "../lib/supabase.js";

const LIMIT = 60;

async function read(path) {
  const response = await supabase(path);
  if (!response.ok) throw new Error("Supabase read failed: " + response.status);
  return response.json();
}

export async function GET() {
  try {
    const [items, runs] = await Promise.all([
      read("ai_news_items?select=source,title,blurb,url,image_url,published_at&order=published_at.desc,id.desc&limit=" + LIMIT),
      read("ai_news_runs?select=ran_at&order=ran_at.desc&limit=1"),
    ]);
    return Response.json(
      {
        generated: runs[0]?.ran_at ?? null,
        items: items.map((it) => ({ source: it.source, date: it.published_at, title: it.title, blurb: it.blurb, url: it.url, image: it.image_url })),
      },
      // Browsers and Vercel's CDN keep a copy for 5 minutes, so visitors rarely reach Supabase.
      { headers: { "Cache-Control": "public, max-age=300, s-maxage=300" } }
    );
  } catch (error) {
    console.error("AI news feed failed:", error.message);
    return Response.json({ error: "AI news is temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
