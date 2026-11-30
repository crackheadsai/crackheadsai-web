// Backup AI news job: pulls the newest posts from AI company RSS/Atom feeds into Supabase.
// A Vercel Schedule in vercel.json runs it on weekdays at 7, 9 and 11 AM and 1, 3 and 5 PM Central.
// The address is public, so it only runs when Vercel sends the CRON_SECRET password.
import { SOURCES } from "../netlify/lib/ai-news-sources.mjs";
import { parseFeed } from "../netlify/lib/ai-news-parse.mjs";
import { supabase } from "../lib/supabase.js";

const PER_SOURCE = 10;
const MAX_AGE_DAYS = 30;

async function write(path, options) {
  const response = await supabase(path, "SUPABASE_SECRET_KEY", {
    ...options,
    headers: { "Content-Type": "application/json", Prefer: "return=minimal", ...options.headers },
  });
  if (!response.ok) throw new Error("Supabase " + path.split("?")[0] + " write failed: " + response.status);
}

async function readSource(source) {
  const response = await fetch(source.feed, {
    headers: { Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml", "User-Agent": "crackheads.ai news reader" },
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(source.name + " returned " + response.status);
  const oldest = Date.now() - MAX_AGE_DAYS * 864e5;
  return parseFeed(await response.text())
    .filter((item) => (!source.match || source.match.test(item.title + " " + item.blurb)) && Date.parse(item.published_at) >= oldest)
    .slice(0, PER_SOURCE)
    .map((item) => ({ ...item, source: source.name }));
}

async function refresh() {
  const results = await Promise.allSettled(SOURCES.map(readSource));
  const items = [], failed = [];
  results.forEach((result, i) => {
    if (result.status === "fulfilled") items.push(...result.value);
    else { failed.push(SOURCES[i].name); console.error("AI news source failed:", SOURCES[i].name, result.reason?.message); }
  });

  // One row per article URL: anything already saved is left as it was.
  const unique = [...new Map(items.map((item) => [item.url, item])).values()];
  if (unique.length) {
    await write("ai_news_items?on_conflict=url", {
      method: "POST",
      headers: { Prefer: "return=minimal,resolution=ignore-duplicates" },
      body: JSON.stringify(unique),
    });
  }
  await write("ai_news_runs", { method: "POST", body: JSON.stringify({ items_found: unique.length, failed_sources: failed }) });
  console.log("AI news refresh: " + unique.length + " items, " + failed.length + " failed sources");
  return { items: unique.length, failed };
}

export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== "Bearer " + secret) {
    return new Response("Unauthorized", { status: 401 });
  }
  try {
    return Response.json(await refresh(), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("AI news refresh failed:", error.message);
    return Response.json({ error: "Refresh failed." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
